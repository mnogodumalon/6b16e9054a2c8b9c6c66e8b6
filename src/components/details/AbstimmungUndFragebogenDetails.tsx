import type { AbstimmungUndFragebogen, EntwuerfeStadtpark } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf } from '@/lib/journey/rules';

export interface AbstimmungUndFragebogenDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: AbstimmungUndFragebogen;
  /** N:1-Ziel „EntwuerfeStadtpark": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  entwuerfeStadtparkList: EntwuerfeStadtpark[];
  /** Klick auf die EntwuerfeStadtpark-Relation → overlay.push auf dessen Detail. */
  onOpenEntwuerfeStadtpark?: (record: EntwuerfeStadtpark) => void;
}

export function AbstimmungUndFragebogenDetails({
  record,
  entwuerfeStadtparkList,
  onOpenEntwuerfeStadtpark,
}: AbstimmungUndFragebogenDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  const erster_favoritTarget = entwuerfeStadtparkList.find(r => r.record_id === extractRecordId(record.fields.erster_favorit));
  const zweiter_favoritTarget = entwuerfeStadtparkList.find(r => r.record_id === extractRecordId(record.fields.zweiter_favorit));
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('abstimmung_und_fragebogen', 'nutzungshaeufigkeit')} value={record.fields.nutzungshaeufigkeit} format="pill" />
        <RecordField label={fieldLabel('abstimmung_und_fragebogen', 'grund_nichtnutzung')} value={record.fields.grund_nichtnutzung} format="longtext" className="md:col-span-2" />
        <RecordField label={fieldLabel('abstimmung_und_fragebogen', 'begleitung')} value={Array.isArray(record.fields.begleitung) ? record.fields.begleitung.map((v: unknown) => (v && typeof v === 'object' && 'label' in v) ? (v as {label: unknown}).label : v).join(', ') : null} format="text" />
        <RecordField label={fieldLabel('abstimmung_und_fragebogen', 'altersgruppe_kinder')} value={Array.isArray(record.fields.altersgruppe_kinder) ? record.fields.altersgruppe_kinder.map((v: unknown) => (v && typeof v === 'object' && 'label' in v) ? (v as {label: unknown}).label : v).join(', ') : null} format="text" />
        <RecordField label={fieldLabel('abstimmung_und_fragebogen', 'wuensche')} value={record.fields.wuensche} format="longtext" className="md:col-span-2" />
        <RecordField label={fieldLabel('abstimmung_und_fragebogen', 'eigene_altersgruppe')} value={record.fields.eigene_altersgruppe} format="pill" />
        <RecordField label={fieldLabel('abstimmung_und_fragebogen', 'postleitzahl')} value={record.fields.postleitzahl} format="text" />
      </RecordSection>

      {/* N:1 — verknüpfte Records: IMMER klickbar, nie eine Text-Sackgasse. */}
      <RecordSection title={t('relations')} cols={2}>
        <RecordRelation
          label={fieldLabel('abstimmung_und_fragebogen', 'erster_favorit')}
          name={erster_favoritTarget ? (displayNameOf('entwuerfe_stadtpark', erster_favoritTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={[erster_favoritTarget?.fields.planungsbuero].filter(Boolean).join(' · ') || undefined}
          onClick={erster_favoritTarget && onOpenEntwuerfeStadtpark ? () => onOpenEntwuerfeStadtpark!(erster_favoritTarget!) : undefined}
        />
        <RecordRelation
          label={fieldLabel('abstimmung_und_fragebogen', 'zweiter_favorit')}
          name={zweiter_favoritTarget ? (displayNameOf('entwuerfe_stadtpark', zweiter_favoritTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={[zweiter_favoritTarget?.fields.planungsbuero].filter(Boolean).join(' · ') || undefined}
          onClick={zweiter_favoritTarget && onOpenEntwuerfeStadtpark ? () => onOpenEntwuerfeStadtpark!(zweiter_favoritTarget!) : undefined}
        />
      </RecordSection>

      <RecordAttachments appId={APP_IDS.ABSTIMMUNG_UND_FRAGEBOGEN} recordId={record.record_id} readOnly={!perms.canWrite('abstimmung_und_fragebogen')} />
    </>
  );
}
