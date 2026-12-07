import type { EntwuerfeStadtpark, AbstimmungUndFragebogen } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { MediaThumbnail } from '@/components/widgets/MediaViewer';
import { SatelliteSection } from '@/components/SatelliteSection';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf } from '@/lib/journey/rules';

export interface EntwuerfeStadtparkDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: EntwuerfeStadtpark;
  /** 1:N „Abstimmung und Fragebogen" (erster_favorit): VOLLE Liste — der Block filtert auf diesen Record. */
  abstimmungUndFragebogenErsterFavoritList: AbstimmungUndFragebogen[];
  /** Zeilen-Klick → overlay.push auf das AbstimmungUndFragebogen-Detail (nie der Edit-Dialog). */
  onOpenAbstimmungUndFragebogenErsterFavorit: (record: AbstimmungUndFragebogen) => void;
  /** Kontextuelles „+": öffnet den AbstimmungUndFragebogen-Dialog mit diesem Record vorgesetzt. */
  onAddAbstimmungUndFragebogenErsterFavorit?: () => void;
  /** 1:N „Abstimmung und Fragebogen" (zweiter_favorit): VOLLE Liste — der Block filtert auf diesen Record. */
  abstimmungUndFragebogenZweiterFavoritList: AbstimmungUndFragebogen[];
  /** Zeilen-Klick → overlay.push auf das AbstimmungUndFragebogen-Detail (nie der Edit-Dialog). */
  onOpenAbstimmungUndFragebogenZweiterFavorit: (record: AbstimmungUndFragebogen) => void;
  /** Kontextuelles „+": öffnet den AbstimmungUndFragebogen-Dialog mit diesem Record vorgesetzt. */
  onAddAbstimmungUndFragebogenZweiterFavorit?: () => void;
}

export function EntwuerfeStadtparkDetails({
  record,
  abstimmungUndFragebogenErsterFavoritList,
  onOpenAbstimmungUndFragebogenErsterFavorit,
  onAddAbstimmungUndFragebogenErsterFavorit,
  abstimmungUndFragebogenZweiterFavoritList,
  onOpenAbstimmungUndFragebogenZweiterFavorit,
  onAddAbstimmungUndFragebogenZweiterFavorit,
}: EntwuerfeStadtparkDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('entwuerfe_stadtpark', 'kurzbeschreibung')} value={record.fields.kurzbeschreibung} format="longtext" className="md:col-span-2" />
        <RecordField label={fieldLabel('entwuerfe_stadtpark', 'reihenfolge')} value={record.fields.reihenfolge} format="text" />
        <RecordField label={fieldLabel('entwuerfe_stadtpark', 'titel')} value={record.fields.titel} format="text" />
        <RecordField label={fieldLabel('entwuerfe_stadtpark', 'planungsbuero')} value={record.fields.planungsbuero} format="text" />
        <RecordField label={fieldLabel('entwuerfe_stadtpark', 'bild')} className="md:col-span-2">
          {record.fields.bild ? (
            <MediaThumbnail src={record.fields.bild as string} fit="contain" className="max-h-64 w-full rounded-lg" />
          ) : '—'}
        </RecordField>
      </RecordSection>

      <SatelliteSection
        title={`${appLabel('abstimmung_und_fragebogen')} · ${fieldLabel('abstimmung_und_fragebogen', 'erster_favorit')}`}
        items={abstimmungUndFragebogenErsterFavoritList.filter(r => extractRecordId(r.fields.erster_favorit) === record.record_id)}
        map={r => ({ name: displayNameOf('abstimmung_und_fragebogen', r.fields as Record<string, unknown>) || appLabel('abstimmung_und_fragebogen'), meta: undefined })}
        onOpen={onOpenAbstimmungUndFragebogenErsterFavorit}
        onAdd={onAddAbstimmungUndFragebogenErsterFavorit}
        getKey={r => r.record_id}
      />

      <SatelliteSection
        title={`${appLabel('abstimmung_und_fragebogen')} · ${fieldLabel('abstimmung_und_fragebogen', 'zweiter_favorit')}`}
        items={abstimmungUndFragebogenZweiterFavoritList.filter(r => extractRecordId(r.fields.zweiter_favorit) === record.record_id)}
        map={r => ({ name: displayNameOf('abstimmung_und_fragebogen', r.fields as Record<string, unknown>) || appLabel('abstimmung_und_fragebogen'), meta: undefined })}
        onOpen={onOpenAbstimmungUndFragebogenZweiterFavorit}
        onAdd={onAddAbstimmungUndFragebogenZweiterFavorit}
        getKey={r => r.record_id}
      />

      <RecordAttachments appId={APP_IDS.ENTWUERFE_STADTPARK} recordId={record.record_id} readOnly={!perms.canWrite('entwuerfe_stadtpark')} />
    </>
  );
}
