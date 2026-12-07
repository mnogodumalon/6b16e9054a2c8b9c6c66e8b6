/**
 * Field rules — GENERATED from the app metadata. Do not edit.
 *
 * The mechanical truth about every field: what kind it is, whether the
 * platform's base view marks it required, which lookup keys exist, where an
 * applookup points, what the label is. `useStepForm` validates against these
 * rules and phrases its messages with the real labels; `toWirePayload` uses
 * them to shape the create payload; `SHAPES` tells a page which input FORM
 * fits the data (a date pair wants a calendar, not two fields) — it is a
 * signal, not a gate.
 */
import { appLabel, fieldLabel, lookupLabel } from '@/i18n';
import { formatDate, formatDateTime } from '@/lib/formatters';
import { policyLabel } from './policy';
import { LOOKUP_OPTIONS } from '@/types/app';

export type EntityKey = 'entwuerfe_stadtpark' | 'abstimmung_und_fragebogen';

/** The text fields of each entity — what a search may run over (generated;
 *  `never` for an entity without text of its own, e.g. a link table). */
export interface StringFields {
  "entwuerfe_stadtpark": "kurzbeschreibung" | "titel" | "planungsbuero";
  "abstimmung_und_fragebogen": "grund_nichtnutzung" | "wuensche" | "postleitzahl";
}
export type StringFieldKey<E extends EntityKey> = E extends keyof StringFields ? StringFields[E] : never;

/** The applookup fields of each entity (generated). A pick stored through
 *  `form.set` on one of these must carry its display name — at compile time
 *  (`StepForm.set`), because the review would otherwise show the id. */
export interface RecordFields {
  "entwuerfe_stadtpark": never;
  "abstimmung_und_fragebogen": "erster_favorit" | "zweiter_favorit";
}
export type RecordFieldKey<E extends EntityKey> = E extends keyof RecordFields ? RecordFields[E] : never;

export type FieldKind =
  | 'text'
  | 'textarea'
  | 'email'
  | 'tel'
  | 'url'
  | 'number'
  | 'bool'
  | 'date'
  | 'datetime'
  | 'lookup'
  | 'multilookup'
  | 'record'
  | 'multirecord'
  | 'file'
  | 'geo';

export interface FieldRule {
  key: string;
  fulltype: string;
  kind: FieldKind;
  /** From the app's base view. A public page may override this per field. */
  required: boolean;
  /** Build-time label — `labelOf()` prefers the runtime i18n bundle. */
  label: string;
  /** Whether a journey may write it as a value. `file` is false: a file is UPLOADED
   *  (`form.file(key)` → FileField; the chosen file travels in the create as a data URL). */
  writable: boolean;
  maxLength?: number;
  /** lookup / multilookup: the ONLY valid write values. */
  options?: string[];
  /** record / multirecord: the target app (always) and its entity key (when inside this appgroup). */
  targetAppId?: string;
  targetEntity?: EntityKey;
  format?: 'currency';
  /** HTML autocomplete token derived from the field name (given-name, email, tel, …). */
  autoComplete?: string;
}

export interface EntityInfo {
  key: EntityKey;
  appId: string;
  label: string;
  /** PascalCase plural — `get<pascal>()` on the service. */
  pascal: string;
  /** The single-record suffix — `create<single>()` on the service. */
  single: string;
}

/** Input-form signals per entity: which data shape each field (pair) has.
 *  `range`  — two date fields that form a stay/period → AvailabilityRangePicker
 *  `choice` — a lookup with few options → ChoiceGroup pills instead of a select
 *  `record` — an applookup → EntitySelectStep with search, never a raw id field
 *  `stock`  — a quantity that has a stock/capacity counterpart → show it, warn on overshoot */
export type Shape =
  | { kind: 'range'; from: string; to: string }
  | { kind: 'choice'; field: string; count: number }
  | { kind: 'record'; field: string; targetEntity?: EntityKey }
  | { kind: 'stock'; field: string };

export const ENTITIES: Record<EntityKey, EntityInfo> = {
  "entwuerfe_stadtpark": {
    "key": "entwuerfe_stadtpark",
    "appId": "6b16e8de9c8cf6b849f0882a",
    "label": "Entwürfe Stadtpark",
    "pascal": "EntwuerfeStadtpark",
    "single": "EntwuerfeStadtparkEntry"
  },
  "abstimmung_und_fragebogen": {
    "key": "abstimmung_und_fragebogen",
    "appId": "6b16e8e4b5aeb502e5816362",
    "label": "Abstimmung und Fragebogen",
    "pascal": "AbstimmungUndFragebogen",
    "single": "AbstimmungUndFragebogenEntry"
  }
};

export const FIELD_RULES: Record<EntityKey, Record<string, FieldRule>> = {
  "entwuerfe_stadtpark": {
    "kurzbeschreibung": {
      "key": "kurzbeschreibung",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": true,
      "label": "Kurzbeschreibung",
      "writable": true
    },
    "reihenfolge": {
      "key": "reihenfolge",
      "fulltype": "number",
      "kind": "number",
      "required": false,
      "label": "Reihenfolge der Anzeige",
      "writable": true
    },
    "titel": {
      "key": "titel",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Titel des Entwurfs",
      "writable": true,
      "maxLength": 4000
    },
    "planungsbuero": {
      "key": "planungsbuero",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Planungsbüro",
      "writable": true,
      "maxLength": 4000
    },
    "bild": {
      "key": "bild",
      "fulltype": "file",
      "kind": "file",
      "required": true,
      "label": "Bild des Entwurfs",
      "writable": false
    }
  },
  "abstimmung_und_fragebogen": {
    "erster_favorit": {
      "key": "erster_favorit",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": true,
      "label": "Erster Favorit",
      "writable": true,
      "targetAppId": "6b16e8de9c8cf6b849f0882a",
      "targetEntity": "entwuerfe_stadtpark"
    },
    "zweiter_favorit": {
      "key": "zweiter_favorit",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": false,
      "label": "Zweiter Favorit",
      "writable": true,
      "targetAppId": "6b16e8de9c8cf6b849f0882a",
      "targetEntity": "entwuerfe_stadtpark"
    },
    "nutzungshaeufigkeit": {
      "key": "nutzungshaeufigkeit",
      "fulltype": "lookup/radio",
      "kind": "lookup",
      "required": true,
      "label": "Wie oft nutzt du den Park?",
      "writable": true,
      "options": [
        "taeglich",
        "woechentlich",
        "selten",
        "nie"
      ]
    },
    "grund_nichtnutzung": {
      "key": "grund_nichtnutzung",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": false,
      "label": "Warum nutzt du den Park nie? (nur falls du Nie gewählt hast)",
      "writable": true
    },
    "begleitung": {
      "key": "begleitung",
      "fulltype": "multiplelookup/checkbox",
      "kind": "multilookup",
      "required": false,
      "label": "Mit wem bist du meistens im Park?",
      "writable": true,
      "options": [
        "allein",
        "mit_kindern",
        "mit_hund",
        "mit_freunden"
      ]
    },
    "altersgruppe_kinder": {
      "key": "altersgruppe_kinder",
      "fulltype": "multiplelookup/checkbox",
      "kind": "multilookup",
      "required": false,
      "label": "Welche Altersgruppe haben die Kinder? (nur falls du Mit Kindern gewählt hast)",
      "writable": true,
      "options": [
        "alter_0_3",
        "alter_4_6",
        "alter_7_12",
        "alter_13_17"
      ]
    },
    "wuensche": {
      "key": "wuensche",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": false,
      "label": "Deine Wünsche für den Park",
      "writable": true
    },
    "eigene_altersgruppe": {
      "key": "eigene_altersgruppe",
      "fulltype": "lookup/select",
      "kind": "lookup",
      "required": false,
      "label": "Deine Altersgruppe",
      "writable": true,
      "options": [
        "unter_18",
        "alter_18_29",
        "alter_30_49",
        "alter_50_64",
        "alter_65_plus"
      ]
    },
    "postleitzahl": {
      "key": "postleitzahl",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Postleitzahl",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "postal-code"
    }
  }
};

export const SHAPES: Record<EntityKey, Shape[]> = {
  "entwuerfe_stadtpark": [],
  "abstimmung_und_fragebogen": [
    {
      "kind": "choice",
      "field": "nutzungshaeufigkeit",
      "count": 4
    },
    {
      "kind": "choice",
      "field": "eigene_altersgruppe",
      "count": 5
    },
    {
      "kind": "record",
      "field": "erster_favorit",
      "targetEntity": "entwuerfe_stadtpark"
    },
    {
      "kind": "record",
      "field": "zweiter_favorit",
      "targetEntity": "entwuerfe_stadtpark"
    }
  ]
};

/** The fields a record of this entity is recognised by (a person: first and
 *  last name; else its title-like text field) — the same choice the dashboard's
 *  enrichment makes for `<key>Name`. `useRecordSearch` resolves an applookup to
 *  this name (`ctx.ref('gast')` in `toItem`). */
export const DISPLAY_FIELDS: Record<EntityKey, string[]> = {
  "entwuerfe_stadtpark": [
    "titel"
  ],
  "abstimmung_und_fragebogen": [
    "grund_nichtnutzung"
  ]
};

/** The display name of a record: its display fields joined, else the first
 *  non-empty text value, else ''. */
/** A display-field value as text: strings as they are, a lookup `{ key, label }`
 *  (either door hydrates lookups to objects) by its label — an entity whose
 *  only title-like field is a lookup/select otherwise had no name at all. */
/** A date reads as a date (a target whose only readable fields are `beginn`/`ende` — Doodle KB 6),
 *  a number as a number; a record URL or a bare id is never a name (0.0.389). */
export function displayPart(v: unknown): string {
  if (typeof v === 'string') {
    const s = v.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return formatDate(s);
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(s)) return formatDateTime(s);
    if (/^https?:\/\//.test(s) || /^[0-9a-f]{24}$/i.test(s)) return '';
    return s;
  }
  if (typeof v === 'number') return Number.isFinite(v) ? String(v) : '';
  if (v && typeof v === 'object' && 'label' in v) {
    const l = (v as { label?: unknown }).label;
    return l === null || l === undefined ? '' : String(l).trim();
  }
  return '';
}

export function displayNameOf(entity: EntityKey, fields: Record<string, unknown>): string {
  const parts = (DISPLAY_FIELDS[entity] ?? [])
    .map(k => displayPart(fields[k]))
    .filter(v => v !== '');
  if (parts.length > 0) return parts.join(' ');
  for (const [k, rule] of Object.entries(FIELD_RULES[entity] ?? {})) {
    if (rule.kind !== 'text' && rule.kind !== 'email') continue;
    const v = fields[k];
    if (typeof v === 'string' && v.trim() !== '') return v.trim();
  }
  return '';
}

export function ruleOf(entity: EntityKey, key: string): FieldRule | undefined {
  return FIELD_RULES[entity]?.[key];
}

/** The field label as the user sees it — the owner's policy label first (a
 *  public page's "Felder anpassen"), runtime bundle second, generated label last. */
export function labelOf(entity: EntityKey, key: string): string {
  const own = policyLabel(entity, key);
  if (own) return own;
  const fromBundle = fieldLabel(entity, key);
  if (fromBundle !== key) return fromBundle;
  return ruleOf(entity, key)?.label ?? key;
}

export function entityLabel(entity: EntityKey): string {
  const fromBundle = appLabel(entity);
  if (fromBundle !== entity) return fromBundle;
  return ENTITIES[entity]?.label ?? entity;
}

/** Lookup options with runtime labels — the only legitimate source of `{key,label}` pairs. */
export function optionsOf(entity: EntityKey, key: string): Array<{ key: string; label: string }> {
  const generated = (LOOKUP_OPTIONS as Record<string, Record<string, Array<{ key: string; label: string }>>>)[entity]?.[key];
  if (generated && generated.length) return generated.map(o => ({ key: o.key, label: o.label }));
  const keys = ruleOf(entity, key)?.options ?? [];
  return keys.map(k => ({ key: k, label: lookupLabel(entity, key, k) ?? k }));
}

/** „Nicht ausgefüllt“ for a required field, by its kind: a checkbox that is
 *  `false` is NOT filled — the person did not consent (live 03.11.2026: a
 *  consent page validated with the box unticked and the grant took it). Every
 *  other kind is isEmptyValue. */
export function isUnfilled(entity: EntityKey, key: string, v: unknown): boolean {
  if (ruleOf(entity, key)?.kind === 'bool') return v !== true;
  return isEmptyValue(v);
}

export function isEmptyValue(v: unknown): boolean {
  if (v === undefined || v === null) return true;
  if (typeof v === 'string') return v.trim() === '';
  if (Array.isArray(v)) return v.length === 0;
  if (typeof v === 'object' && 'from' in (v as object) && 'to' in (v as object)) {
    const r = v as { from: unknown; to: unknown };
    return isEmptyValue(r.from) && isEmptyValue(r.to);
  }
  return false;
}
