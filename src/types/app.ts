import { lookupLabel } from '@/i18n';

// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export type LookupValue = { key: string; label: string };
/** A raw record URL (applookup reference). NEVER render this directly
 *  in JSX — it is a URL, not a display value. Show the enriched `*Name`
 *  field or resolve it via the entity map instead. Assignable to/from
 *  string everywhere; the `& {}` keeps the alias NAME visible in tsc
 *  error messages (a plain primitive alias gets normalized away). */
export type RecordUrl = string & {};
export type GeoLocation = { lat: number; long: number; info?: string };
/** A geo value as the REST API takes it on WRITE: `info` is required there
 *  (400 illegal_field_value "must contain the key 'info'" without it). A point
 *  nobody named — the device's position, a map click — is named by its
 *  coordinates. Every write path calls this (service, public client); anything
 *  that is not a point passes through untouched. */
export function geoForWire(v: unknown): unknown {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return v;
  const g = v as { lat?: unknown; long?: unknown; info?: unknown };
  if (typeof g.lat !== 'number' || typeof g.long !== 'number') return v;
  if (typeof g.info === 'string' && g.info.trim()) return v;
  return { ...g, info: `${g.lat.toFixed(5)}, ${g.long.toFixed(5)}` };
}

export type AttachmentType = 'file' | 'note' | 'url' | 'json';
export interface Attachment {
  id: string;
  type: AttachmentType;
  label: string | null;
  value: string | null;
  active: boolean;
  createdat?: string | null;
  updatedat?: string | null;
}

export interface AttachmentInput {
  type: AttachmentType;
  label?: string;
  value: string;
  active?: boolean;
}

export interface EntwuerfeStadtpark {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    kurzbeschreibung?: string;
    reihenfolge?: number;
    titel?: string;
    planungsbuero?: string;
    bild?: string;
  };
}

export interface AbstimmungUndFragebogen {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    erster_favorit?: RecordUrl; // applookup -> URL zu 'EntwuerfeStadtpark' Record
    zweiter_favorit?: RecordUrl; // applookup -> URL zu 'EntwuerfeStadtpark' Record
    nutzungshaeufigkeit?: LookupValue;
    grund_nichtnutzung?: string;
    begleitung?: LookupValue[];
    altersgruppe_kinder?: LookupValue[];
    wuensche?: string;
    eigene_altersgruppe?: LookupValue;
    postleitzahl?: string;
  };
}

export const APP_IDS = {
  ENTWUERFE_STADTPARK: '6b16e8de9c8cf6b849f0882a',
  ABSTIMMUNG_UND_FRAGEBOGEN: '6b16e8e4b5aeb502e5816362',
} as const;


export const LOOKUP_OPTIONS: Record<string, Record<string, {key: string, label: string}[]>> = {
  'abstimmung_und_fragebogen': {
    nutzungshaeufigkeit: [{ key: "taeglich", get label() { return lookupLabel('abstimmung_und_fragebogen', 'nutzungshaeufigkeit', "taeglich") ?? "Täglich"; } }, { key: "woechentlich", get label() { return lookupLabel('abstimmung_und_fragebogen', 'nutzungshaeufigkeit', "woechentlich") ?? "Wöchentlich"; } }, { key: "selten", get label() { return lookupLabel('abstimmung_und_fragebogen', 'nutzungshaeufigkeit', "selten") ?? "Selten"; } }, { key: "nie", get label() { return lookupLabel('abstimmung_und_fragebogen', 'nutzungshaeufigkeit', "nie") ?? "Nie"; } }],
    begleitung: [{ key: "allein", get label() { return lookupLabel('abstimmung_und_fragebogen', 'begleitung', "allein") ?? "Allein"; } }, { key: "mit_kindern", get label() { return lookupLabel('abstimmung_und_fragebogen', 'begleitung', "mit_kindern") ?? "Mit Kindern"; } }, { key: "mit_hund", get label() { return lookupLabel('abstimmung_und_fragebogen', 'begleitung', "mit_hund") ?? "Mit Hund"; } }, { key: "mit_freunden", get label() { return lookupLabel('abstimmung_und_fragebogen', 'begleitung', "mit_freunden") ?? "Mit Freunden"; } }],
    altersgruppe_kinder: [{ key: "alter_0_3", get label() { return lookupLabel('abstimmung_und_fragebogen', 'altersgruppe_kinder', "alter_0_3") ?? "0 bis 3 Jahre"; } }, { key: "alter_4_6", get label() { return lookupLabel('abstimmung_und_fragebogen', 'altersgruppe_kinder', "alter_4_6") ?? "4 bis 6 Jahre"; } }, { key: "alter_7_12", get label() { return lookupLabel('abstimmung_und_fragebogen', 'altersgruppe_kinder', "alter_7_12") ?? "7 bis 12 Jahre"; } }, { key: "alter_13_17", get label() { return lookupLabel('abstimmung_und_fragebogen', 'altersgruppe_kinder', "alter_13_17") ?? "13 bis 17 Jahre"; } }],
    eigene_altersgruppe: [{ key: "unter_18", get label() { return lookupLabel('abstimmung_und_fragebogen', 'eigene_altersgruppe', "unter_18") ?? "Unter 18 Jahre"; } }, { key: "alter_18_29", get label() { return lookupLabel('abstimmung_und_fragebogen', 'eigene_altersgruppe', "alter_18_29") ?? "18 bis 29 Jahre"; } }, { key: "alter_30_49", get label() { return lookupLabel('abstimmung_und_fragebogen', 'eigene_altersgruppe', "alter_30_49") ?? "30 bis 49 Jahre"; } }, { key: "alter_50_64", get label() { return lookupLabel('abstimmung_und_fragebogen', 'eigene_altersgruppe', "alter_50_64") ?? "50 bis 64 Jahre"; } }, { key: "alter_65_plus", get label() { return lookupLabel('abstimmung_und_fragebogen', 'eigene_altersgruppe', "alter_65_plus") ?? "65 Jahre und älter"; } }],
  },
};

// Optimistic LookupValue writes: never re-type a label — resolve the schema
// option instead (its label is a locale-aware getter; falls back to the key).
// WRONG: status: { key: 'offen', label: 'Offen' }   (frozen in one language)
// RIGHT: status: lookupOption('<appKey>', 'status', 'offen')
export function lookupOption(app: string, field: string, key: string): LookupValue {
  return LOOKUP_OPTIONS[app]?.[field]?.find(o => o.key === key) ?? { key, label: key };
}

export const FIELD_TYPES: Record<string, Record<string, string>> = {
  'entwuerfe_stadtpark': {
    'kurzbeschreibung': 'string/textarea',
    'reihenfolge': 'number',
    'titel': 'string/text',
    'planungsbuero': 'string/text',
    'bild': 'file',
  },
  'abstimmung_und_fragebogen': {
    'erster_favorit': 'applookup/select',
    'zweiter_favorit': 'applookup/select',
    'nutzungshaeufigkeit': 'lookup/radio',
    'grund_nichtnutzung': 'string/textarea',
    'begleitung': 'multiplelookup/checkbox',
    'altersgruppe_kinder': 'multiplelookup/checkbox',
    'wuensche': 'string/textarea',
    'eigene_altersgruppe': 'lookup/select',
    'postleitzahl': 'string/text',
  },
};

export const HUB_TOPOLOGY: Record<string, { field: string; entity: string }[]> = {
};

type StripLookup<T> = {
  [K in keyof T]: T[K] extends LookupValue | undefined ? string | LookupValue | undefined
    : T[K] extends LookupValue[] | undefined ? string[] | LookupValue[] | undefined
    : T[K];
};

// Helper Types for creating new records (lookup fields as plain strings for API)
export type CreateEntwuerfeStadtpark = StripLookup<EntwuerfeStadtpark['fields']>;
export type CreateAbstimmungUndFragebogen = StripLookup<AbstimmungUndFragebogen['fields']>;