/**
 * EntityCrud — pre-generated CRUD + overlay plumbing for the dashboard.
 * Compose it; NEVER re-roll dialog state, submit handlers, an overlay stack
 * or a RecordOverlayHost in the page — this file owns all of it.
 *
 * API at a glance:
 *   const data = useDashboardData();
 *   const crud = useEntityCrud(data, {
 *     // optional — the ONE semantic slot on the overlay: the record's next
 *     // workflow step. Return undefined for types without one.
 *     footer: (top) => top.type === 'entwuerfeStadtpark'
 *       ? { label: …, onClick: () => … }
 *       : undefined,
 *   });
 *
 *   `top.type` is the SAME camelCase key as `crud.<entity>` — one spelling
 *   per entity, everywhere in this API.
 *   …
 *   crud.entwuerfeStadtpark.openCreate({ …defaults })   // create dialog, prefilled — defaults are
 *                                       // shape-tolerant: bare lookup keys / record ids are fine
 *   crud.entwuerfeStadtpark.openEdit(record)            // edit dialog (recordId + defaults wired)
 *   crud.entwuerfeStadtpark.openDetail(record)          // record overlay — pass the RAW record,
 *                                       // enrichment is resolved inside
 *   crud.overlay                         // RecordOverlayStack<OverlayItem> for drills:
 *                                       // push / pop / replace / close
 *   crud.enriched.entwuerfeStadtpark              // the display-ready array for EVERY entity —
 *                                       // Enriched* where relations exist, the raw array
 *                                       // otherwise. Reuse these; never call enrich*()
 *                                       // in the page, and never guess which entity has
 *                                       // one: they all do.
 *   {crud.surfaces}                      // render ONCE at the end of the page JSX:
 *                                       // all entity dialogs + the overlay host
 *
 * Built in (do NOT re-implement): optimistic update + Rückgängig counter-write
 * on edit, fetchAll-on-error, edit-from-overlay, and per-entity overlay bodies
 * (RecordHeader + <{Entity}Details> with every relation reachable and the
 * contextual "+" prefilled; list-field back-references additionally get a
 * "choose existing" picker that links an EXISTING record — built in, do not
 * re-roll). Drag writes (onEventDrop/onCardMove) stay YOURS:
 * optimistic setter first, PATCH in background, undoToast with counter-write.
 *
 * Overlay content per entity (the host renders these — you never compose
 * Details blocks yourself):
 *   entwuerfe_stadtpark: kurzbeschreibung, reihenfolge, titel, planungsbuero, bild  ·  ← abstimmung_und_fragebogen (list + contextual +) · ← abstimmung_und_fragebogen (list + contextual +)
 *   abstimmung_und_fragebogen: erster_favorit, zweiter_favorit, nutzungshaeufigkeit, grund_nichtnutzung, begleitung, altersgruppe_kinder, wuensche, eigene_altersgruppe, …  ·  → entwuerfe_stadtpark
 */
import { useState, useMemo, type ReactNode } from 'react';
import type { EntwuerfeStadtpark, AbstimmungUndFragebogen } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { LivingAppsService, createRecordUrl } from '@/services/livingAppsService';
import { enrichAbstimmungUndFragebogen } from '@/lib/enrich';
import type { EnrichedAbstimmungUndFragebogen } from '@/types/enriched';
import { useDashboardData } from '@/hooks/useDashboardData';
import {
  useRecordOverlayStack, RecordOverlayHost, RecordHeader,
  type RecordOverlayStack,
} from '@/components/widgets/RecordView';
import { EntwuerfeStadtparkDialog, type EntwuerfeStadtparkDialogDefaults } from '@/components/dialogs/EntwuerfeStadtparkDialog';
import { EntwuerfeStadtparkDetails } from '@/components/details/EntwuerfeStadtparkDetails';
import { AbstimmungUndFragebogenDialog, type AbstimmungUndFragebogenDialogDefaults } from '@/components/dialogs/AbstimmungUndFragebogenDialog';
import { AbstimmungUndFragebogenDetails } from '@/components/details/AbstimmungUndFragebogenDetails';
import { AI_PHOTO_SCAN, AI_PHOTO_LOCATION } from '@/config/ai-features';
import { t, appLabel } from '@/i18n';
import { undoToast } from '@/lib/polish';
import { usePermissions } from '@/lib/permissions';
import { toast } from 'sonner';
import { syncDoorsAfterWrite } from '@/lib/publicDoors';
import { displayNameOf } from '@/lib/journey/rules';

// The overlay union — one branch per entity, `record` typed the way the data
// flows: Enriched* where enrichment exists, the raw record type otherwise.
// The host resolves enrichment itself; pages pass raw records everywhere.
export type OverlayItem =
  | { type: 'entwuerfeStadtpark'; record: EntwuerfeStadtpark }
  | { type: 'abstimmungUndFragebogen'; record: EnrichedAbstimmungUndFragebogen };

/** The useDashboardData() return — pass it in, never re-fetch inside. */
export type EntityCrudData = ReturnType<typeof useDashboardData>;

export interface EntityCrudOptions {
  /** Per-type overlay footer — the record's next workflow step. */
  /** The action may return a sentence — the reason the step was NOT taken; the overlay shows it under the button. */
  footer?: (top: OverlayItem) => ReactNode | { label: ReactNode; onClick: () => void | string | Promise<void | string> } | undefined;
  placement?: 'side' | 'center';
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export interface EntityCrudApi<TRecord, TDefaults> {
  /** Open the create dialog, optionally prefilled (shape-tolerant defaults). */
  openCreate: (defaults?: TDefaults) => void;
  /** Open the edit dialog for a record (recordId + defaults are wired). */
  openEdit: (record: TRecord) => void;
  /** Open the record overlay (raw record is fine — enrichment resolved inside). */
  openDetail: (record: TRecord) => void;
  /** May the signed-in user create/change records of this list? (the
   *  platform's rights — show a „+ Neu“ only when true; openCreate/openEdit
   *  refuse with a notice otherwise). */
  canWrite: boolean;
}

export interface EntityCrud {
  /** The overlay stack for drills: push / pop / replace / close. */
  overlay: RecordOverlayStack<OverlayItem>;
  /** Render ONCE at the end of the page JSX — all dialogs + the overlay host. */
  surfaces: ReactNode;
  entwuerfeStadtpark: EntityCrudApi<EntwuerfeStadtpark, EntwuerfeStadtparkDialogDefaults>;
  abstimmungUndFragebogen: EntityCrudApi<AbstimmungUndFragebogen, AbstimmungUndFragebogenDialogDefaults>;
  /** The display-ready array per entity: Enriched* where an enrich function
   *  exists, the raw array otherwise. One key per entity so no page has to
   *  know which is which. Reuse these; never re-enrich in the page. */
  enriched: { entwuerfeStadtpark: EntwuerfeStadtpark[]; abstimmungUndFragebogen: EnrichedAbstimmungUndFragebogen[] };
}

export function useEntityCrud(data: EntityCrudData, options?: EntityCrudOptions): EntityCrud {
  const overlay = useRecordOverlayStack<OverlayItem>();
  // the platform's rights of the signed-in user (lib/permissions.ts) — unknown = allowed
  const perms = usePermissions();
  const refuse = () => { toast.error(t('perm_denied_title'), { description: t('perm_denied_desc') }); };
  const [entwuerfeStadtparkDialog, setEntwuerfeStadtparkDialog] = useState<{ defaults?: EntwuerfeStadtparkDialogDefaults; editing?: EntwuerfeStadtpark } | null>(null);
  const [abstimmungUndFragebogenDialog, setAbstimmungUndFragebogenDialog] = useState<{ defaults?: AbstimmungUndFragebogenDialogDefaults; editing?: AbstimmungUndFragebogen } | null>(null);
  const enrichedAbstimmungUndFragebogen = useMemo(() => enrichAbstimmungUndFragebogen(data.abstimmungUndFragebogen, { entwuerfeStadtparkMap: data.entwuerfeStadtparkMap }), [data.abstimmungUndFragebogen, data.entwuerfeStadtparkMap]);

  function detailEntwuerfeStadtpark(record: EntwuerfeStadtpark, push = false) {
    const item: OverlayItem = { type: 'entwuerfeStadtpark', record };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitEntwuerfeStadtpark(fields: EntwuerfeStadtpark['fields']) {
    const editing = entwuerfeStadtparkDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setEntwuerfeStadtpark(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateEntwuerfeStadtparkEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('entwuerfe_stadtpark')} — ${t('crud_updated')}`, async () => {
        data.setEntwuerfeStadtpark(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateEntwuerfeStadtparkEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
      void syncDoorsAfterWrite('entwuerfe_stadtpark', editing.record_id, fields as Record<string, unknown>);
    } else {
      const made = await LivingAppsService.createEntwuerfeStadtparkEntry(fields);
      undoToast(`${appLabel('entwuerfe_stadtpark')} — ${t('crud_created')}`);
      // EF-51: a new parent record gets its pair of doors right away (the record's own link)
      const madeId = (made as { id?: string; record_id?: string } | undefined)?.id ?? (made as { record_id?: string } | undefined)?.record_id;
      if (madeId) void syncDoorsAfterWrite('entwuerfe_stadtpark', madeId, fields as Record<string, unknown>).then(r => { if (!r.ok) toast.error(r.message ? `${t('door_failed')}: ${r.message}` : t('door_failed_later')); });
      data.fetchAll();
    }
  }

  function detailAbstimmungUndFragebogen(record: AbstimmungUndFragebogen, push = false) {
    const rec = enrichedAbstimmungUndFragebogen.find(r => r.record_id === record.record_id);
    if (!rec) return;
    const item: OverlayItem = { type: 'abstimmungUndFragebogen', record: rec };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitAbstimmungUndFragebogen(fields: AbstimmungUndFragebogen['fields']) {
    const editing = abstimmungUndFragebogenDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setAbstimmungUndFragebogen(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateAbstimmungUndFragebogenEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('abstimmung_und_fragebogen')} — ${t('crud_updated')}`, async () => {
        data.setAbstimmungUndFragebogen(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateAbstimmungUndFragebogenEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
      void syncDoorsAfterWrite('abstimmung_und_fragebogen', editing.record_id, fields as Record<string, unknown>);
    } else {
      const made = await LivingAppsService.createAbstimmungUndFragebogenEntry(fields);
      undoToast(`${appLabel('abstimmung_und_fragebogen')} — ${t('crud_created')}`);
      // EF-51: a new parent record gets its pair of doors right away (the record's own link)
      const madeId = (made as { id?: string; record_id?: string } | undefined)?.id ?? (made as { record_id?: string } | undefined)?.record_id;
      if (madeId) void syncDoorsAfterWrite('abstimmung_und_fragebogen', madeId, fields as Record<string, unknown>).then(r => { if (!r.ok) toast.error(r.message ? `${t('door_failed')}: ${r.message}` : t('door_failed_later')); });
      data.fetchAll();
    }
  }

  const surfaces = (
    <>
      <EntwuerfeStadtparkDialog
        open={entwuerfeStadtparkDialog !== null}
        onClose={() => setEntwuerfeStadtparkDialog(null)}
        onSubmit={submitEntwuerfeStadtpark}
        defaultValues={entwuerfeStadtparkDialog?.defaults}
        recordId={entwuerfeStadtparkDialog?.editing?.record_id}
        enablePhotoScan={AI_PHOTO_SCAN['EntwuerfeStadtpark']}
        enablePhotoLocation={AI_PHOTO_LOCATION['EntwuerfeStadtpark']}
      />
      <AbstimmungUndFragebogenDialog
        open={abstimmungUndFragebogenDialog !== null}
        onClose={() => setAbstimmungUndFragebogenDialog(null)}
        onSubmit={submitAbstimmungUndFragebogen}
        defaultValues={abstimmungUndFragebogenDialog?.defaults}
        recordId={abstimmungUndFragebogenDialog?.editing?.record_id}
        entwuerfeStadtparkList={data.entwuerfeStadtpark}
        enablePhotoScan={AI_PHOTO_SCAN['AbstimmungUndFragebogen']}
        enablePhotoLocation={AI_PHOTO_LOCATION['AbstimmungUndFragebogen']}
      />
      <RecordOverlayHost
        overlay={overlay}
        placement={options?.placement}
        size={options?.size}
        footer={options?.footer}
        render={(top) => {
          if (top.type === 'entwuerfeStadtpark') {
            return (
              <>
                <RecordHeader title={displayNameOf('entwuerfe_stadtpark', top.record.fields as Record<string, unknown>) || appLabel('entwuerfe_stadtpark')} subtitle={undefined} />
                <EntwuerfeStadtparkDetails
                  record={top.record}
                  abstimmungUndFragebogenErsterFavoritList={data.abstimmungUndFragebogen}
                  onOpenAbstimmungUndFragebogenErsterFavorit={(r) => detailAbstimmungUndFragebogen(r, true)}
                  onAddAbstimmungUndFragebogenErsterFavorit={perms.canWrite('abstimmung_und_fragebogen') ? () => setAbstimmungUndFragebogenDialog({ defaults: { erster_favorit: createRecordUrl(APP_IDS.ENTWUERFE_STADTPARK, top.record.record_id) } }) : undefined}
                  abstimmungUndFragebogenZweiterFavoritList={data.abstimmungUndFragebogen}
                  onOpenAbstimmungUndFragebogenZweiterFavorit={(r) => detailAbstimmungUndFragebogen(r, true)}
                  onAddAbstimmungUndFragebogenZweiterFavorit={perms.canWrite('abstimmung_und_fragebogen') ? () => setAbstimmungUndFragebogenDialog({ defaults: { zweiter_favorit: createRecordUrl(APP_IDS.ENTWUERFE_STADTPARK, top.record.record_id) } }) : undefined}
                />
              </>
            );
          }
          if (top.type === 'abstimmungUndFragebogen') {
            return (
              <>
                <RecordHeader title={displayNameOf('abstimmung_und_fragebogen', top.record.fields as Record<string, unknown>) || appLabel('abstimmung_und_fragebogen')} subtitle={undefined} />
                <AbstimmungUndFragebogenDetails
                  record={top.record}
                  entwuerfeStadtparkList={data.entwuerfeStadtpark}
                  onOpenEntwuerfeStadtpark={(r) => detailEntwuerfeStadtpark(r, true)}
                />
              </>
            );
          }
          return null;
        }}
        canEdit={(top) => {
          if (top.type === 'entwuerfeStadtpark') return perms.canWrite('entwuerfe_stadtpark');
          if (top.type === 'abstimmungUndFragebogen') return perms.canWrite('abstimmung_und_fragebogen');
          return true;
        }}
        onEdit={(top) => {
          overlay.close();
          if (top.type === 'entwuerfeStadtpark') setEntwuerfeStadtparkDialog({ editing: top.record, defaults: top.record.fields });
          if (top.type === 'abstimmungUndFragebogen') setAbstimmungUndFragebogenDialog({ editing: top.record, defaults: top.record.fields });
        }}
      />
    </>
  );

  return {
    overlay,
    surfaces,
    entwuerfeStadtpark: {
      openCreate: (defaults?: EntwuerfeStadtparkDialogDefaults) => (perms.canWrite('entwuerfe_stadtpark') ? setEntwuerfeStadtparkDialog({ defaults }) : refuse()),
      openEdit: (record: EntwuerfeStadtpark) => (perms.canWrite('entwuerfe_stadtpark') ? setEntwuerfeStadtparkDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: EntwuerfeStadtpark) => detailEntwuerfeStadtpark(record, false),
      canWrite: perms.canWrite('entwuerfe_stadtpark'),
    },
    abstimmungUndFragebogen: {
      openCreate: (defaults?: AbstimmungUndFragebogenDialogDefaults) => (perms.canWrite('abstimmung_und_fragebogen') ? setAbstimmungUndFragebogenDialog({ defaults }) : refuse()),
      openEdit: (record: AbstimmungUndFragebogen) => (perms.canWrite('abstimmung_und_fragebogen') ? setAbstimmungUndFragebogenDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: AbstimmungUndFragebogen) => detailAbstimmungUndFragebogen(record, false),
      canWrite: perms.canWrite('abstimmung_und_fragebogen'),
    },
    enriched: { entwuerfeStadtpark: data.entwuerfeStadtpark, abstimmungUndFragebogen: enrichedAbstimmungUndFragebogen },
  };
}
