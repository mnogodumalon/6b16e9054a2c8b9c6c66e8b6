/**
 * AbstimmungUndFragebogenDialog — pre-generated create/edit dialog for AbstimmungUndFragebogen.
 *
 * Props: open, onClose, onSubmit(fields) => Promise<void>, defaultValues?,
 * recordId? (pass when EDITING — enables the attachments section),
 * entwuerfeStadtparkList (full hook array — resolves the EntwuerfeStadtpark applookup),
 * enablePhotoScan?, enablePhotoLocation?.
 *
 * defaultValues is SHAPE-TOLERANT and its prop type is the EXPORTED
 * AbstimmungUndFragebogenDialogDefaults — NOT the entity field type: lookup fields accept
 * the bare KEY string (or LookupValue), applookup fields the bare record id
 * (or record URL); the dialog normalizes. Type prefill STATE with the export:
 *  ❌ useState<Partial<AbstimmungUndFragebogen['fields']>>({ … })   // LookupValue fields reject string prefills (TS2322)
 *  ✓ useState<AbstimmungUndFragebogenDialogDefaults | undefined>(undefined)
 */
import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import type { AbstimmungUndFragebogen, EntwuerfeStadtpark, LookupValue, CreateAbstimmungUndFragebogen } from '@/types/app';
import { APP_IDS, LOOKUP_OPTIONS } from '@/types/app';
import { extractRecordId, createRecordUrl, cleanFieldsForApi, getUserProfile, LivingAppsService } from '@/services/livingAppsService';
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { ComputedContext } from '@/config/form-enhancements/types';
import { applyFieldOrder, flattenFieldOrder, applyDefaults, evalComputed, numberInputProps, clampNumberValue, classifyComputed, extractApplookupRefs, mergeApplookupRefs, resolveApplookupRef, dialogLabel, dropHidden } from '@/config/form-enhancements/types';
import { formEnhancements, computedDeps, computedApplookupRefs } from '@/config/form-enhancements/AbstimmungUndFragebogen';
import { AttachmentsSection } from '@/components/AttachmentsSection';
import { requiredMessage } from '@/lib/journey/messages';
import { displayNameOf } from '@/lib/journey/rules';
import { t, appLabel, fieldLabel, lookupLabel, localeTag, CURRENCY } from '@/i18n';
import { Textarea } from '@/components/ui/textarea';
import { Combobox } from '@/components/Combobox';
import { EntwuerfeStadtparkDialog } from '@/components/dialogs/EntwuerfeStadtparkDialog';
import { Checkbox } from '@/components/ui/checkbox';
import { IconAlertCircle, IconCamera, IconChevronDown, IconCircleCheck, IconClipboard, IconFileText, IconLoader2, IconPhotoPlus, IconSparkles, IconUpload, IconX } from '@tabler/icons-react';
import { fileToDataUri, extractFromInput, extractPhotoMeta, reverseGeocode } from '@/lib/ai';
import { lookupKey, lookupKeys } from '@/lib/formatters';

/** Widened prefill type for AbstimmungUndFragebogenDialog.defaultValues — see file header. */
export type AbstimmungUndFragebogenDialogDefaults = Omit<AbstimmungUndFragebogen['fields'], 'nutzungshaeufigkeit' | 'begleitung' | 'altersgruppe_kinder' | 'eigene_altersgruppe'> & {
    nutzungshaeufigkeit?: LookupValue | string;
    begleitung?: (LookupValue | string)[];
    altersgruppe_kinder?: (LookupValue | string)[];
    eigene_altersgruppe?: LookupValue | string;
  };

interface AbstimmungUndFragebogenDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (fields: AbstimmungUndFragebogen['fields']) => Promise<void>;
  /** SHAPE-TOLERANT: lookup fields accept the bare key (string) or the
   *  LookupValue object; applookup fields the bare record id or the full
   *  record URL — the dialog normalizes both. */
  defaultValues?: AbstimmungUndFragebogenDialogDefaults;
  /** Record id when editing — enables the attachments section. Omit on create. */
  recordId?: string;
  entwuerfeStadtparkList: EntwuerfeStadtpark[];
  enablePhotoScan?: boolean;
  enablePhotoLocation?: boolean;
}

// defaultValues are SHAPE-TOLERANT: the dialog resolves bare lookup keys via
// its own options and bare record ids via the field's target app — consumers
// never carry the LookupValue/record-URL shape in their head.
const NORMALIZE_LOOKUPS: Record<string, readonly { key: string; label: string }[]> = {
  nutzungshaeufigkeit: LOOKUP_OPTIONS['abstimmung_und_fragebogen']?.['nutzungshaeufigkeit'] ?? [],
  begleitung: LOOKUP_OPTIONS['abstimmung_und_fragebogen']?.['begleitung'] ?? [],
  altersgruppe_kinder: LOOKUP_OPTIONS['abstimmung_und_fragebogen']?.['altersgruppe_kinder'] ?? [],
  eigene_altersgruppe: LOOKUP_OPTIONS['abstimmung_und_fragebogen']?.['eigene_altersgruppe'] ?? [],
};
const NORMALIZE_APPLOOKUPS: Record<string, string> = {
  erster_favorit: APP_IDS.ENTWUERFE_STADTPARK,
  zweiter_favorit: APP_IDS.ENTWUERFE_STADTPARK,
};
function normalizeDefaults(values: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = { ...values };
  for (const [k, opts] of Object.entries(NORMALIZE_LOOKUPS)) {
    const v = out[k];
    if (typeof v === 'string') out[k] = opts.find(o => o.key === v) ?? { key: v, label: v };
    else if (Array.isArray(v)) out[k] = v.map(x => (typeof x === 'string' ? opts.find(o => o.key === x) ?? { key: x, label: x } : x));
  }
  for (const [k, appId] of Object.entries(NORMALIZE_APPLOOKUPS)) {
    const v = out[k];
    if (typeof v === 'string' && v !== '' && !v.startsWith('http')) out[k] = createRecordUrl(appId, v);
    else if (Array.isArray(v)) out[k] = v.map(x => (typeof x === 'string' && x !== '' && !x.startsWith('http') ? createRecordUrl(appId, x) : x));
  }
  return out;
}

export function AbstimmungUndFragebogenDialog({ open, onClose, onSubmit, defaultValues, recordId, entwuerfeStadtparkList, enablePhotoScan = true, enablePhotoLocation = true }: AbstimmungUndFragebogenDialogProps) {
  const [fields, setFields] = useState<Partial<AbstimmungUndFragebogen['fields']>>({});
  const [saving, setSaving] = useState(false);
  const normalizedDefaults = useMemo<Record<string, unknown> | undefined>(
    () => (defaultValues ? normalizeDefaults(defaultValues as Record<string, unknown>) : undefined),
    [defaultValues],
  );
  // Dirty-tracking: in edit-mode the Speichern button is disabled until the
  // user actually changes something. JSON.stringify is good enough for our
  // fields (plain values + LookupValue objects + string arrays).
  const isDirty = useMemo(() => {
    if (!normalizedDefaults) return true;  // create-mode: always allow submit
    try {
      return JSON.stringify(fields) !== JSON.stringify(normalizedDefaults);
    } catch {
      return true;
    }
  }, [fields, normalizedDefaults]);
  // Inline-Create state for "EntwuerfeStadtpark" target. The dropdown's
  // "+ Neuer …" option opens a sub-dialog; on submit we POST, add the new
  // record to the local `extraEntwuerfeStadtpark` list, and select it in
  // the originating Combobox via the captured `createEntwuerfeStadtparkField`.
  const [createEntwuerfeStadtparkOpen, setCreateEntwuerfeStadtparkOpen] = useState(false);
  const [createEntwuerfeStadtparkInitial, setCreateEntwuerfeStadtparkInitial] = useState('');
  const [createEntwuerfeStadtparkField, setCreateEntwuerfeStadtparkField] = useState<string>('');
  const [extraEntwuerfeStadtpark, setExtraEntwuerfeStadtpark] = useState< EntwuerfeStadtpark[]>([]);
  const entwuerfeStadtparkListAll = useMemo(
    () => [...entwuerfeStadtparkList, ...extraEntwuerfeStadtpark],
    [entwuerfeStadtparkList, extraEntwuerfeStadtpark],
  );
  function openCreateEntwuerfeStadtpark(fieldKey: string, q: string) {
    setCreateEntwuerfeStadtparkField(fieldKey);
    setCreateEntwuerfeStadtparkInitial(q);
    setCreateEntwuerfeStadtparkOpen(true);
  }
  // Fields the plan assigns to a tool (empty without a plan).
  const SYSTEM_ASSIGNED: string[] = [];
  const PLAN_CREATE_PRESETS: Partial<CreateAbstimmungUndFragebogen> = {};
  const [showErrors, setShowErrors] = useState(false);
  const REQUIRED_FIELDS = ['erster_favorit', 'nutzungshaeufigkeit'] as const;
  const missingRequired = REQUIRED_FIELDS.filter(k => {
    const v = (fields as Record<string, unknown>)[k];
    return v == null || v === '' || (Array.isArray(v) && v.length === 0);
  });
  const [aiOpen, setAiOpen] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [scanSuccess, setScanSuccess] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [usePersonalInfo, setUsePersonalInfo] = useState(() => {
    try { return localStorage.getItem('ai-use-personal-info') === 'true'; } catch { return false; }
  });
  const [showProfileInfo, setShowProfileInfo] = useState(false);
  const [profileData, setProfileData] = useState<Record<string, unknown> | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [aiText, setAiText] = useState('');

  // Computed-field plumbing. Pure no-op when formEnhancements.computed is {}.
  // The number renderer uses computedValues only as a fallback when the user
  // hasn't typed anything — clearing the input always restores the computation.
  // computedContext exposes applookup list props so { kind: 'applookup', ... }
  // operands can resolve to numeric fields on the target record.
  const computedContext = useMemo<ComputedContext>(() => ({
    lookupLists: {
      'erster_favorit': entwuerfeStadtparkList,
      'zweiter_favorit': entwuerfeStadtparkList,
    },
  }), [entwuerfeStadtparkList, entwuerfeStadtparkList, ]);
  const computedValues = useMemo<Record<string, number | null>>(() => {
    let out: Record<string, number | null> = {};
    const entries = Object.entries(formEnhancements.computed);
    for (let i = 0; i < 5; i++) {
      const merged: Record<string, unknown> = { ...(fields as Record<string, unknown>) };
      for (const [k, v] of Object.entries(out)) {
        if (v === null) continue;
        const cur = merged[k];
        if (cur === undefined || cur === null || cur === '') merged[k] = v;
      }
      const next: Record<string, number | null> = {};
      let changed = false;
      for (const [key, spec] of entries) {
        const v = evalComputed(spec, merged, computedContext);
        next[key] = v;
        if (v !== out[key]) changed = true;
      }
      out = next;
      if (!changed) break;
    }
    return out;
  }, [fields, computedContext]);

  useEffect(() => {
    if (open) {
      setFields(applyDefaults({ ...(recordId ? {} : normalizeDefaults(PLAN_CREATE_PRESETS)), ...(normalizedDefaults ?? {}) }, formEnhancements.defaults) as Partial<AbstimmungUndFragebogen['fields']>);
      setPreview(null);
      setScanSuccess(false);
      setAiText('');
      setSubmitError(null);
    }
  }, [open, normalizedDefaults]);
  useEffect(() => {
    try { localStorage.setItem('ai-use-personal-info', String(usePersonalInfo)); } catch {}
  }, [usePersonalInfo]);
  async function handleShowProfileInfo() {
    if (showProfileInfo) { setShowProfileInfo(false); return; }
    setProfileLoading(true);
    try {
      const p = await getUserProfile();
      setProfileData(p);
    } catch {
      setProfileData(null);
    } finally {
      setProfileLoading(false);
      setShowProfileInfo(true);
    }
  }

  // Submit errors surface IN the dialog (it is modal — a banner in the page
  // body would be hidden behind it). A consumer onSubmit that THROWS (the
  // documented "throw to prevent closing" validation pattern) lands here:
  // the dialog stays open, nothing is saved, the message is visible.
  const [submitError, setSubmitError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (missingRequired.length > 0) {
      setShowErrors(true);
      return;
    }
    setSaving(true);
    setSubmitError(null);
    try {
      // Fill empty number slots from computed values; user-typed values always win.
      // CRITICAL: only backend-mapped keys may be backfilled. Virtual computeds
      // (sub-agent invents `_netto`, `_bestellung_gesamtbetrag` etc. for the
      // "Berechnungen" display) have no backend counterpart — writing them
      // triggers a 422 from the Living-Apps API ("field does not exist").
      const merged = { ...fields };
      for (const [key, val] of Object.entries(computedValues)) {
        if (val === null) continue;
        if (!backendFieldSet.has(key)) continue;
        const cur = (merged as Record<string, unknown>)[key];
        if (cur === undefined || cur === null || cur === '') {
          (merged as Record<string, unknown>)[key] = val;
        }
      }
      const clean = cleanFieldsForApi(merged, 'abstimmung_und_fragebogen');
      await onSubmit(clean as AbstimmungUndFragebogen['fields']);
      onClose();
    } catch (err) {
      setSubmitError(err instanceof Error && err.message ? err.message : t('submit_error'));
    } finally {
      setSaving(false);
    }
  }

  async function handleAiExtract(file?: File) {
    if (!file && !aiText.trim()) return;
    setScanning(true);
    setScanSuccess(false);
    try {
      let uri: string | undefined;
      let gps: { latitude: number; longitude: number } | null = null;
      let geoAddr = '';
      const parts: string[] = [];
      if (file) {
        const [dataUri, meta] = await Promise.all([fileToDataUri(file), extractPhotoMeta(file)]);
        uri = dataUri;
        if (file.type.startsWith('image/')) setPreview(uri);
        gps = enablePhotoLocation ? meta?.gps ?? null : null;
        if (gps) {
          geoAddr = await reverseGeocode(gps.latitude, gps.longitude);
          parts.push(`Location coordinates: ${gps.latitude}, ${gps.longitude}`);
          if (geoAddr) parts.push(`Reverse-geocoded address: ${geoAddr}`);
        }
        if (meta?.dateTime) {
          parts.push(`Date taken: ${meta.dateTime.replace(/^(\d{4}):(\d{2}):(\d{2})/, '$1-$2-$3')}`);
        }
      }
      const contextParts: string[] = [];
      if (parts.length) {
        contextParts.push(`<photo-metadata>\nThe following metadata was extracted from the photo\'s EXIF data:\n${parts.join('\n')}\n</photo-metadata>`);
      }
      contextParts.push(`<available-records field="erster_favorit" entity="Entwürfe Stadtpark">\n${JSON.stringify(entwuerfeStadtparkList.map(r => ({ record_id: r.record_id, ...r.fields })), null, 2)}\n</available-records>`);
      contextParts.push(`<available-records field="zweiter_favorit" entity="Entwürfe Stadtpark">\n${JSON.stringify(entwuerfeStadtparkList.map(r => ({ record_id: r.record_id, ...r.fields })), null, 2)}\n</available-records>`);
      if (usePersonalInfo) {
        try {
          const profile = await getUserProfile();
          contextParts.push(`<user-profile>\nThe following is the logged-in user\'s personal information. Use this to pre-fill relevant fields like name, email, address, company etc. when appropriate:\n${JSON.stringify(profile, null, 2)}\n</user-profile>`);
        } catch (err) {
          console.warn('Failed to fetch user profile:', err);
        }
      }
      const photoContext = contextParts.length ? contextParts.join('\n') : undefined;
      const schema = `{\n  "erster_favorit": string | null, // Display name from Entwürfe Stadtpark (see <available-records>)\n  "zweiter_favorit": string | null, // Display name from Entwürfe Stadtpark (see <available-records>)\n  "nutzungshaeufigkeit": LookupValue | null, // Wie oft nutzt du den Park? (select one key: "taeglich" | "woechentlich" | "selten" | "nie") mapping: taeglich=Täglich, woechentlich=Wöchentlich, selten=Selten, nie=Nie\n  "grund_nichtnutzung": string | null, // Warum nutzt du den Park nie? (nur falls du Nie gewählt hast)\n  "begleitung": LookupValue[] | null, // Mit wem bist du meistens im Park? (select one or more keys: "allein" | "mit_kindern" | "mit_hund" | "mit_freunden") mapping: allein=Allein, mit_kindern=Mit Kindern, mit_hund=Mit Hund, mit_freunden=Mit Freunden\n  "altersgruppe_kinder": LookupValue[] | null, // Welche Altersgruppe haben die Kinder? (nur falls du Mit Kindern gewählt hast) (select one or more keys: "alter_0_3" | "alter_4_6" | "alter_7_12" | "alter_13_17") mapping: alter_0_3=0 bis 3 Jahre, alter_4_6=4 bis 6 Jahre, alter_7_12=7 bis 12 Jahre, alter_13_17=13 bis 17 Jahre\n  "wuensche": string | null, // Deine Wünsche für den Park\n  "eigene_altersgruppe": LookupValue | null, // Deine Altersgruppe (select one key: "unter_18" | "alter_18_29" | "alter_30_49" | "alter_50_64" | "alter_65_plus") mapping: unter_18=Unter 18 Jahre, alter_18_29=18 bis 29 Jahre, alter_30_49=30 bis 49 Jahre, alter_50_64=50 bis 64 Jahre, alter_65_plus=65 Jahre und älter\n  "postleitzahl": string | null, // Postleitzahl\n}`;
      const raw = await extractFromInput<Record<string, unknown>>(schema, {
        dataUri: uri,
        userText: aiText.trim() || undefined,
        photoContext,
        intent: DIALOG_INTENT,
      });
      setFields(prev => {
        const merged = { ...prev } as Record<string, unknown>;
        function matchName(name: string, candidates: string[]): boolean {
          const n = name.toLowerCase().trim();
          return candidates.some(c => c.toLowerCase().includes(n) || n.includes(c.toLowerCase()));
        }
        const applookupKeys = new Set<string>(["erster_favorit", "zweiter_favorit"]);
        for (const [k, v] of Object.entries(raw)) {
          if (applookupKeys.has(k)) continue;
          if (v != null) merged[k] = v;
        }
        const erster_favoritName = raw['erster_favorit'] as string | null;
        if (erster_favoritName) {
          const erster_favoritMatch = entwuerfeStadtparkList.find(r => matchName(erster_favoritName!, [String(r.fields.titel ?? '')]));
          if (erster_favoritMatch) merged['erster_favorit'] = createRecordUrl(APP_IDS.ENTWUERFE_STADTPARK, erster_favoritMatch.record_id);
        }
        const zweiter_favoritName = raw['zweiter_favorit'] as string | null;
        if (zweiter_favoritName) {
          const zweiter_favoritMatch = entwuerfeStadtparkList.find(r => matchName(zweiter_favoritName!, [String(r.fields.titel ?? '')]));
          if (zweiter_favoritMatch) merged['zweiter_favorit'] = createRecordUrl(APP_IDS.ENTWUERFE_STADTPARK, zweiter_favoritMatch.record_id);
        }
        return merged as Partial<AbstimmungUndFragebogen['fields']>;
      });
      setAiText('');
      setScanSuccess(true);
      setTimeout(() => setScanSuccess(false), 3000);
    } catch (err) {
      console.error(`${t('scan_error')}:`, err);
      alert(err instanceof Error ? err.message : String(err));
    } finally {
      setScanning(false);
    }
  }

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (f) handleAiExtract(f);
    e.target.value = '';
  }

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && (file.type.startsWith('image/') || file.type === 'application/pdf')) {
      handleAiExtract(file);
    }
  }, []);

  // EDIT is a record, not a prefill: openCreate(defaults) used to read „bearbeiten“
  // (acceptance 4, L-42) because the title keyed on defaultValues
  const DIALOG_INTENT = recordId
    ? (formEnhancements.title?.edit ?? t('edit_entity', { entity: appLabel('abstimmung_und_fragebogen') }))
    : (formEnhancements.title?.create ?? t('new_entity', { entity: appLabel('abstimmung_und_fragebogen') }));
  // the dialog's word for a field — the config may rename it (S-3)
  const labelFor = (k: string) => dialogLabel(formEnhancements, k, fieldLabel('abstimmung_und_fragebogen', k));

  const fieldBlocks: Record<string, React.ReactNode> = {
    'erster_favorit': (
      <div key="erster_favorit" className="space-y-1.5">
        <Label htmlFor="erster_favorit">{labelFor('erster_favorit')} <span className="text-destructive" aria-hidden="true">*</span></Label>
        <Combobox
          id="erster_favorit"
          placeholder="Welcher Entwurf gefällt dir?"
          items={entwuerfeStadtparkListAll.map(r => ({
            id: r.record_id,
            label: displayNameOf('entwuerfe_stadtpark', r.fields as Record<string, unknown>) || r.record_id,
          }))}
          value={extractRecordId(fields.erster_favorit)}
          onChange={id => setFields(f => ({ ...f, erster_favorit: id ? createRecordUrl(APP_IDS.ENTWUERFE_STADTPARK, id) : undefined }))}
          onCreateNew={(q) => openCreateEntwuerfeStadtpark("erster_favorit", q)}
          createLabel={t('create_in', { entity: appLabel('entwuerfe_stadtpark') })}
        />
        {showErrors && !fields.erster_favorit && (
          <p className="text-xs text-destructive mt-1" role="alert">{requiredMessage('abstimmung_und_fragebogen', 'erster_favorit')}</p>
        )}
      </div>
    ),
    'zweiter_favorit': (
      <div key="zweiter_favorit" className="space-y-1.5">
        <Label htmlFor="zweiter_favorit">{labelFor('zweiter_favorit')}</Label>
        <Combobox
          id="zweiter_favorit"
          placeholder="Welcher Entwurf noch?"
          items={entwuerfeStadtparkListAll.map(r => ({
            id: r.record_id,
            label: displayNameOf('entwuerfe_stadtpark', r.fields as Record<string, unknown>) || r.record_id,
          }))}
          value={extractRecordId(fields.zweiter_favorit)}
          onChange={id => setFields(f => ({ ...f, zweiter_favorit: id ? createRecordUrl(APP_IDS.ENTWUERFE_STADTPARK, id) : undefined }))}
          onCreateNew={(q) => openCreateEntwuerfeStadtpark("zweiter_favorit", q)}
          createLabel={t('create_in', { entity: appLabel('entwuerfe_stadtpark') })}
        />
      </div>
    ),
    'nutzungshaeufigkeit': (
      <div key="nutzungshaeufigkeit" className="space-y-1.5">
        <Label htmlFor="nutzungshaeufigkeit">{labelFor('nutzungshaeufigkeit')} <span className="text-destructive" aria-hidden="true">*</span></Label>
        <div role="radiogroup" className="flex flex-wrap gap-1.5">
          <button
            type="button"
            role="radio"
            aria-checked={lookupKey(fields.nutzungshaeufigkeit) === 'taeglich'}
            onClick={() => setFields(f => ({ ...f, nutzungshaeufigkeit: (lookupKey(f.nutzungshaeufigkeit) === 'taeglich' ? undefined : 'taeglich') as any }))}
            className={`inline-flex items-center justify-center min-h-9 max-sm:min-h-11 max-sm:px-4 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
              lookupKey(fields.nutzungshaeufigkeit) === 'taeglich'
                ? 'bg-foreground text-background border-foreground'
                : 'bg-background text-foreground border-input hover:bg-accent'
            }`}
          >
            {lookupLabel('abstimmung_und_fragebogen', 'nutzungshaeufigkeit', 'taeglich') ?? 'Täglich'}
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={lookupKey(fields.nutzungshaeufigkeit) === 'woechentlich'}
            onClick={() => setFields(f => ({ ...f, nutzungshaeufigkeit: (lookupKey(f.nutzungshaeufigkeit) === 'woechentlich' ? undefined : 'woechentlich') as any }))}
            className={`inline-flex items-center justify-center min-h-9 max-sm:min-h-11 max-sm:px-4 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
              lookupKey(fields.nutzungshaeufigkeit) === 'woechentlich'
                ? 'bg-foreground text-background border-foreground'
                : 'bg-background text-foreground border-input hover:bg-accent'
            }`}
          >
            {lookupLabel('abstimmung_und_fragebogen', 'nutzungshaeufigkeit', 'woechentlich') ?? 'Wöchentlich'}
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={lookupKey(fields.nutzungshaeufigkeit) === 'selten'}
            onClick={() => setFields(f => ({ ...f, nutzungshaeufigkeit: (lookupKey(f.nutzungshaeufigkeit) === 'selten' ? undefined : 'selten') as any }))}
            className={`inline-flex items-center justify-center min-h-9 max-sm:min-h-11 max-sm:px-4 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
              lookupKey(fields.nutzungshaeufigkeit) === 'selten'
                ? 'bg-foreground text-background border-foreground'
                : 'bg-background text-foreground border-input hover:bg-accent'
            }`}
          >
            {lookupLabel('abstimmung_und_fragebogen', 'nutzungshaeufigkeit', 'selten') ?? 'Selten'}
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={lookupKey(fields.nutzungshaeufigkeit) === 'nie'}
            onClick={() => setFields(f => ({ ...f, nutzungshaeufigkeit: (lookupKey(f.nutzungshaeufigkeit) === 'nie' ? undefined : 'nie') as any }))}
            className={`inline-flex items-center justify-center min-h-9 max-sm:min-h-11 max-sm:px-4 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
              lookupKey(fields.nutzungshaeufigkeit) === 'nie'
                ? 'bg-foreground text-background border-foreground'
                : 'bg-background text-foreground border-input hover:bg-accent'
            }`}
          >
            {lookupLabel('abstimmung_und_fragebogen', 'nutzungshaeufigkeit', 'nie') ?? 'Nie'}
          </button>
        </div>
        {showErrors && !fields.nutzungshaeufigkeit && (
          <p className="text-xs text-destructive mt-1" role="alert">{requiredMessage('abstimmung_und_fragebogen', 'nutzungshaeufigkeit')}</p>
        )}
      </div>
    ),
    'grund_nichtnutzung': (
      <div key="grund_nichtnutzung" className="space-y-1.5">
        <Label htmlFor="grund_nichtnutzung">{labelFor('grund_nichtnutzung')}</Label>
        <Textarea
          id="grund_nichtnutzung"
          placeholder="Was hält dich ab?"
          value={fields.grund_nichtnutzung ?? ''}
          onChange={e => setFields(f => ({ ...f, grund_nichtnutzung: e.target.value }))}
          rows={3}
        />
      </div>
    ),
    'begleitung': (
      <div key="begleitung" className="space-y-1.5">
        <Label htmlFor="begleitung">{labelFor('begleitung')}</Label>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Checkbox
              id="begleitung_allein"
              checked={lookupKeys(fields.begleitung).includes('allein')}
              onCheckedChange={(checked) => {
                setFields(f => {
                  const current = lookupKeys(f.begleitung);
                  const next = checked ? [...current, 'allein'] : current.filter(k => k !== 'allein');
                  return { ...f, begleitung: next.length ? next as any : undefined };
                });
              }}
            />
            <Label htmlFor="begleitung_allein" className="font-normal">{lookupLabel('abstimmung_und_fragebogen', 'begleitung', 'allein') ?? 'Allein'}</Label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="begleitung_mit_kindern"
              checked={lookupKeys(fields.begleitung).includes('mit_kindern')}
              onCheckedChange={(checked) => {
                setFields(f => {
                  const current = lookupKeys(f.begleitung);
                  const next = checked ? [...current, 'mit_kindern'] : current.filter(k => k !== 'mit_kindern');
                  return { ...f, begleitung: next.length ? next as any : undefined };
                });
              }}
            />
            <Label htmlFor="begleitung_mit_kindern" className="font-normal">{lookupLabel('abstimmung_und_fragebogen', 'begleitung', 'mit_kindern') ?? 'Mit Kindern'}</Label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="begleitung_mit_hund"
              checked={lookupKeys(fields.begleitung).includes('mit_hund')}
              onCheckedChange={(checked) => {
                setFields(f => {
                  const current = lookupKeys(f.begleitung);
                  const next = checked ? [...current, 'mit_hund'] : current.filter(k => k !== 'mit_hund');
                  return { ...f, begleitung: next.length ? next as any : undefined };
                });
              }}
            />
            <Label htmlFor="begleitung_mit_hund" className="font-normal">{lookupLabel('abstimmung_und_fragebogen', 'begleitung', 'mit_hund') ?? 'Mit Hund'}</Label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="begleitung_mit_freunden"
              checked={lookupKeys(fields.begleitung).includes('mit_freunden')}
              onCheckedChange={(checked) => {
                setFields(f => {
                  const current = lookupKeys(f.begleitung);
                  const next = checked ? [...current, 'mit_freunden'] : current.filter(k => k !== 'mit_freunden');
                  return { ...f, begleitung: next.length ? next as any : undefined };
                });
              }}
            />
            <Label htmlFor="begleitung_mit_freunden" className="font-normal">{lookupLabel('abstimmung_und_fragebogen', 'begleitung', 'mit_freunden') ?? 'Mit Freunden'}</Label>
          </div>
        </div>
      </div>
    ),
    'altersgruppe_kinder': (
      <div key="altersgruppe_kinder" className="space-y-1.5">
        <Label htmlFor="altersgruppe_kinder">{labelFor('altersgruppe_kinder')}</Label>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Checkbox
              id="altersgruppe_kinder_alter_0_3"
              checked={lookupKeys(fields.altersgruppe_kinder).includes('alter_0_3')}
              onCheckedChange={(checked) => {
                setFields(f => {
                  const current = lookupKeys(f.altersgruppe_kinder);
                  const next = checked ? [...current, 'alter_0_3'] : current.filter(k => k !== 'alter_0_3');
                  return { ...f, altersgruppe_kinder: next.length ? next as any : undefined };
                });
              }}
            />
            <Label htmlFor="altersgruppe_kinder_alter_0_3" className="font-normal">{lookupLabel('abstimmung_und_fragebogen', 'altersgruppe_kinder', 'alter_0_3') ?? '0 bis 3 Jahre'}</Label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="altersgruppe_kinder_alter_4_6"
              checked={lookupKeys(fields.altersgruppe_kinder).includes('alter_4_6')}
              onCheckedChange={(checked) => {
                setFields(f => {
                  const current = lookupKeys(f.altersgruppe_kinder);
                  const next = checked ? [...current, 'alter_4_6'] : current.filter(k => k !== 'alter_4_6');
                  return { ...f, altersgruppe_kinder: next.length ? next as any : undefined };
                });
              }}
            />
            <Label htmlFor="altersgruppe_kinder_alter_4_6" className="font-normal">{lookupLabel('abstimmung_und_fragebogen', 'altersgruppe_kinder', 'alter_4_6') ?? '4 bis 6 Jahre'}</Label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="altersgruppe_kinder_alter_7_12"
              checked={lookupKeys(fields.altersgruppe_kinder).includes('alter_7_12')}
              onCheckedChange={(checked) => {
                setFields(f => {
                  const current = lookupKeys(f.altersgruppe_kinder);
                  const next = checked ? [...current, 'alter_7_12'] : current.filter(k => k !== 'alter_7_12');
                  return { ...f, altersgruppe_kinder: next.length ? next as any : undefined };
                });
              }}
            />
            <Label htmlFor="altersgruppe_kinder_alter_7_12" className="font-normal">{lookupLabel('abstimmung_und_fragebogen', 'altersgruppe_kinder', 'alter_7_12') ?? '7 bis 12 Jahre'}</Label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="altersgruppe_kinder_alter_13_17"
              checked={lookupKeys(fields.altersgruppe_kinder).includes('alter_13_17')}
              onCheckedChange={(checked) => {
                setFields(f => {
                  const current = lookupKeys(f.altersgruppe_kinder);
                  const next = checked ? [...current, 'alter_13_17'] : current.filter(k => k !== 'alter_13_17');
                  return { ...f, altersgruppe_kinder: next.length ? next as any : undefined };
                });
              }}
            />
            <Label htmlFor="altersgruppe_kinder_alter_13_17" className="font-normal">{lookupLabel('abstimmung_und_fragebogen', 'altersgruppe_kinder', 'alter_13_17') ?? '13 bis 17 Jahre'}</Label>
          </div>
        </div>
      </div>
    ),
    'wuensche': (
      <div key="wuensche" className="space-y-1.5">
        <Label htmlFor="wuensche">{labelFor('wuensche')}</Label>
        <Textarea
          id="wuensche"
          placeholder="Was wünschst du dir?"
          value={fields.wuensche ?? ''}
          onChange={e => setFields(f => ({ ...f, wuensche: e.target.value }))}
          rows={3}
        />
      </div>
    ),
    'eigene_altersgruppe': (
      <div key="eigene_altersgruppe" className="space-y-1.5">
        <Label htmlFor="eigene_altersgruppe">{labelFor('eigene_altersgruppe')}</Label>
        <div role="radiogroup" className="flex flex-wrap gap-1.5">
          <button
            type="button"
            role="radio"
            aria-checked={lookupKey(fields.eigene_altersgruppe) === 'unter_18'}
            onClick={() => setFields(f => ({ ...f, eigene_altersgruppe: (lookupKey(f.eigene_altersgruppe) === 'unter_18' ? undefined : 'unter_18') as any }))}
            className={`inline-flex items-center justify-center min-h-9 max-sm:min-h-11 max-sm:px-4 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
              lookupKey(fields.eigene_altersgruppe) === 'unter_18'
                ? 'bg-foreground text-background border-foreground'
                : 'bg-background text-foreground border-input hover:bg-accent'
            }`}
          >
            {lookupLabel('abstimmung_und_fragebogen', 'eigene_altersgruppe', 'unter_18') ?? 'Unter 18 Jahre'}
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={lookupKey(fields.eigene_altersgruppe) === 'alter_18_29'}
            onClick={() => setFields(f => ({ ...f, eigene_altersgruppe: (lookupKey(f.eigene_altersgruppe) === 'alter_18_29' ? undefined : 'alter_18_29') as any }))}
            className={`inline-flex items-center justify-center min-h-9 max-sm:min-h-11 max-sm:px-4 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
              lookupKey(fields.eigene_altersgruppe) === 'alter_18_29'
                ? 'bg-foreground text-background border-foreground'
                : 'bg-background text-foreground border-input hover:bg-accent'
            }`}
          >
            {lookupLabel('abstimmung_und_fragebogen', 'eigene_altersgruppe', 'alter_18_29') ?? '18 bis 29 Jahre'}
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={lookupKey(fields.eigene_altersgruppe) === 'alter_30_49'}
            onClick={() => setFields(f => ({ ...f, eigene_altersgruppe: (lookupKey(f.eigene_altersgruppe) === 'alter_30_49' ? undefined : 'alter_30_49') as any }))}
            className={`inline-flex items-center justify-center min-h-9 max-sm:min-h-11 max-sm:px-4 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
              lookupKey(fields.eigene_altersgruppe) === 'alter_30_49'
                ? 'bg-foreground text-background border-foreground'
                : 'bg-background text-foreground border-input hover:bg-accent'
            }`}
          >
            {lookupLabel('abstimmung_und_fragebogen', 'eigene_altersgruppe', 'alter_30_49') ?? '30 bis 49 Jahre'}
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={lookupKey(fields.eigene_altersgruppe) === 'alter_50_64'}
            onClick={() => setFields(f => ({ ...f, eigene_altersgruppe: (lookupKey(f.eigene_altersgruppe) === 'alter_50_64' ? undefined : 'alter_50_64') as any }))}
            className={`inline-flex items-center justify-center min-h-9 max-sm:min-h-11 max-sm:px-4 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
              lookupKey(fields.eigene_altersgruppe) === 'alter_50_64'
                ? 'bg-foreground text-background border-foreground'
                : 'bg-background text-foreground border-input hover:bg-accent'
            }`}
          >
            {lookupLabel('abstimmung_und_fragebogen', 'eigene_altersgruppe', 'alter_50_64') ?? '50 bis 64 Jahre'}
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={lookupKey(fields.eigene_altersgruppe) === 'alter_65_plus'}
            onClick={() => setFields(f => ({ ...f, eigene_altersgruppe: (lookupKey(f.eigene_altersgruppe) === 'alter_65_plus' ? undefined : 'alter_65_plus') as any }))}
            className={`inline-flex items-center justify-center min-h-9 max-sm:min-h-11 max-sm:px-4 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
              lookupKey(fields.eigene_altersgruppe) === 'alter_65_plus'
                ? 'bg-foreground text-background border-foreground'
                : 'bg-background text-foreground border-input hover:bg-accent'
            }`}
          >
            {lookupLabel('abstimmung_und_fragebogen', 'eigene_altersgruppe', 'alter_65_plus') ?? '65 Jahre und älter'}
          </button>
        </div>
      </div>
    ),
    'postleitzahl': (
      <div key="postleitzahl" className="space-y-1.5">
        <Label htmlFor="postleitzahl">{labelFor('postleitzahl')}</Label>
        <Input
          id="postleitzahl"
          placeholder="z. B. 80331"
          value={fields.postleitzahl ?? ''}
          onChange={e => setFields(f => ({ ...f, postleitzahl: e.target.value }))}
        />
      </div>
    ),
  };
  // Fields this dialog never shows: the config's `hidden` and the fields the
  // OVERVIEW changes with its own button (plan.dashboard.writes, how: button —
  // a control, not a form value; S-3). A required field stays visible.
  const DASHBOARD_BUTTON_FIELDS: string[] = [];
  const ALWAYS_SHOWN: string[] = ['erster_favorit', 'nutzungshaeufigkeit'];
  // the values the plan's create flow sets itself (fixed:…): preset on create and
  // not asked — the dialog is the record's door, the flow's rule still holds (S-12)
  const HIDDEN = new Set<string>([...(formEnhancements.hidden ?? []), ...DASHBOARD_BUTTON_FIELDS, ...(recordId ? [] : Object.keys(PLAN_CREATE_PRESETS))].filter(k => !ALWAYS_SHOWN.includes(k)));
  const orderedFields = dropHidden(applyFieldOrder(Object.keys(fieldBlocks), formEnhancements.fieldOrder), HIDDEN);
  const orderedFieldsKey = orderedFields.map((it) => typeof it === 'string' ? it : it.row.join('+')).join(',');

  // Render-Modell für Computed-Felder:
  //
  //   • BACKEND-FELDER mit computed-Eintrag (z.B. gesamtpreis bei einer
  //     Katzenpension) bleiben als normales Eingabe-Feld stehen. Der Number-
  //     Input nutzt den computed-Wert als Vorschlag, der User kann jederzeit
  //     überschreiben (clearing → restore computed).
  //   • VIRTUELLE computed-Keys (Eintrag in formEnhancements.computed, ABER
  //     kein passendes Backend-Feld in orderedFields) erscheinen NICHT als
  //     Input, sondern unten als kompakte 'Berechnungen'-Übersicht oder als
  //     Inline-Hint unter dem letzten beitragenden Input.
  const FIELD_LABELS: Record<string, string> = {"erster_favorit": "Erster Favorit", "zweiter_favorit": "Zweiter Favorit", "nutzungshaeufigkeit": "Wie oft nutzt du den Park?", "grund_nichtnutzung": "Warum nutzt du den Park nie? (nur falls du Nie gewählt hast)", "begleitung": "Mit wem bist du meistens im Park?", "altersgruppe_kinder": "Welche Altersgruppe haben die Kinder? (nur falls du Mit Kindern gewählt hast)", "wuensche": "Deine Wünsche für den Park", "eigene_altersgruppe": "Deine Altersgruppe", "postleitzahl": "Postleitzahl"};
  const CURRENCY_KEYS = new Set<string>([]);
  // Applookup-Referenz-Labels: pro applookup-Feld in dieser Form (ownKey)
  // eine Map { lookupKey: label } für ALLE Felder des Target-Schemas. Wird
  // beim Render-Walk gefiltert auf die in der computed-Formel tatsächlich
  // referenzierten lookupKeys (siehe applookupRefs unten).
  const APPLOOKUP_LABELS: Record<string, Record<string, string>> = {"erster_favorit": {"kurzbeschreibung": "Kurzbeschreibung", "reihenfolge": "Reihenfolge der Anzeige", "titel": "Titel des Entwurfs", "planungsbuero": "Planungsbüro", "bild": "Bild des Entwurfs"}, "zweiter_favorit": {"kurzbeschreibung": "Kurzbeschreibung", "reihenfolge": "Reihenfolge der Anzeige", "titel": "Titel des Entwurfs", "planungsbuero": "Planungsbüro", "bild": "Bild des Entwurfs"}};
  const inputFields = useMemo(() => flattenFieldOrder(orderedFields), [orderedFieldsKey]);
  const backendFieldSet = useMemo(() => new Set(inputFields), [inputFields.join(',')]);
  const virtualComputed = useMemo(
    () => Object.fromEntries(
      Object.entries(formEnhancements.computed).filter(([k]) => !backendFieldSet.has(k)),
    ),
    [backendFieldSet],
  );
  const virtualFormEnhancements = useMemo(
    () => ({ ...formEnhancements, computed: virtualComputed }),
    [virtualComputed],
  );
  const computedLayout = useMemo(
    () => classifyComputed(virtualFormEnhancements, inputFields, computedDeps),
    [virtualFormEnhancements, inputFields.join(',')],
  );
  // Applookup-Referenzen: pro ownKey (Lookup-Feld im Form) die Liste der
  // lookupKeys, die in irgendeiner computed-Formel referenziert werden.
  // MODUS-1: aus dem Spec-Tree extrahiert. MODUS-2: aus dem Build-Time-
  // Export computedApplookupRefs (parse-formulas hat Regex-Pairs gesammelt).
  // Pro (ownKey, lookupKey)-Paar nur einmal; pro ownKey können aber mehrere
  // lookupKeys gleichzeitig auftauchen (z.B. einzelpreis UND karten10_preis
  // beim Yoga-Kurs), und alle werden separat als Inline-Hint gerendert.
  const applookupRefs = useMemo(
    () => mergeApplookupRefs(
      extractApplookupRefs(formEnhancements.computed),
      computedApplookupRefs,
    ),
    [],
  );
  function summaryLabel(k: string): string {
    if (FIELD_LABELS[k]) return FIELD_LABELS[k];
    // Leading underscore(s) als Virtual-Marker abstreifen; Unterstriche zu
    // Leerzeichen, jedes Wort kapitalisieren. Umlaute kommen vom Sub-Agent
    // direkt im Key (z. B. `_buchung_dauer_nächte`) — JS/TS/Vite unterstützen
    // Unicode-Identifier nativ, daher keine ASCII-Transliteration nötig.
    return k.replace(/^_+/, '')
      .split('_')
      .map(w => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
  }
  function formatSummaryValue(k: string, v: unknown): string {
    if (v === undefined || v === null || v === '' || (typeof v === 'number' && !Number.isFinite(v))) return '—';
    const n = typeof v === 'number' ? v : Number(v);
    if (!Number.isFinite(n)) return String(v);
    // Backend-Feld mit €-Label ODER virtueller Computed-Key, dessen Name nach Geld aussieht.
    const looksLikeCurrency = CURRENCY_KEYS.has(k) || /(?:kosten|preis|betrag|gesamt|netto|brutto|summe|mwst|rabatt|anzahlung|umsatz|saldo)/i.test(k);
    if (looksLikeCurrency) {
      return n.toLocaleString(localeTag(), { style: 'currency', currency: CURRENCY, minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
    return n.toLocaleString(localeTag(), { maximumFractionDigits: 2 });
  }

  return (
    <>
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-lg max-h-[92vh] flex flex-col overflow-hidden p-0 gap-0 max-sm:[&>button]:size-10 max-sm:[&>button]:grid max-sm:[&>button]:place-items-center max-sm:[&>button]:rounded-full max-sm:[&>button]:border max-sm:[&>button]:border-input max-sm:[&>button]:bg-background max-sm:[&>button]:opacity-100 max-sm:[&>button>svg]:size-5">
        <DialogHeader className="px-6 pt-5 pb-3 border-b flex flex-row items-center gap-3 space-y-0">
          <DialogTitle className="flex-1 truncate text-left">{DIALOG_INTENT}</DialogTitle>
          {enablePhotoScan && (
            <button
              type="button"
              onClick={() => setAiOpen(o => !o)}
              aria-expanded={aiOpen}
              aria-controls="ai-fill-panel"
              className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 max-sm:py-2.5 max-sm:px-4 text-xs font-semibold transition-all mr-7 max-sm:mr-12 shadow-sm ${
                aiOpen
                  ? 'bg-primary text-primary-foreground ring-2 ring-primary/30'
                  : 'bg-primary/10 text-primary border border-primary/30 hover:bg-primary/15 hover:border-primary/50'
              }`}
            >
              <IconSparkles className={`h-3.5 w-3.5 ${aiOpen ? '' : 'text-primary'}`} />
              <span className="hidden sm:inline">{t('smart_fill')}</span>
              <IconChevronDown className={`h-3 w-3 transition-transform ${aiOpen ? 'rotate-180' : ''}`} />
            </button>
          )}
        </DialogHeader>
        {enablePhotoScan && aiOpen && (
          <div id="ai-fill-panel" className="border-b bg-muted/20 px-6 py-4 space-y-3">
            <p className="text-xs text-muted-foreground">{t('scan_header_sub')}</p>
            <div className="flex items-start gap-2 pl-0.5">
              <Checkbox
                id="ai-use-personal-info"
                checked={usePersonalInfo}
                onCheckedChange={(v) => setUsePersonalInfo(!!v)}
                className="mt-0.5"
              />
              <span className="text-xs text-muted-foreground leading-snug">
                <Label htmlFor="ai-use-personal-info" className="text-xs font-normal text-muted-foreground cursor-pointer inline">
                  {t('useinfo_label')}
                </Label>
                {' '}
                <button type="button" onClick={handleShowProfileInfo} className="text-xs text-primary hover:underline whitespace-nowrap">
                  {profileLoading ? t('useinfo_loading') : `(${t('useinfo_more')})`}
                </button>
              </span>
            </div>
            {showProfileInfo && (
              <div className="rounded-md border bg-muted/50 p-2 text-xs max-h-40 overflow-y-auto">
                <p className="font-medium mb-1">{t('profile_preamble')}</p>
                {profileData ? Object.values(profileData).map((v, i) => (
                  <span key={i}>{i > 0 && ", "}{typeof v === "object" ? JSON.stringify(v) : String(v)}</span>
                )) : (
                  <span className="text-muted-foreground">{t('useinfo_error')}</span>
                )}
              </div>
            )}

            <input ref={fileInputRef} type="file" accept="image/*,application/pdf" className="hidden" onChange={handleFileSelect} />
            <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFileSelect} />

            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => !scanning && fileInputRef.current?.click()}
              className={`
                relative rounded-xl border-2 border-dashed transition-all duration-200 cursor-pointer
                ${scanning
                  ? 'border-primary/40 bg-primary/5'
                  : scanSuccess
                    ? 'border-green-500/40 bg-green-50/50'
                    : dragOver
                      ? 'border-primary bg-primary/10 scale-[1.01]'
                      : 'border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50'
                }
              `}
            >
              {scanning ? (
                <div className="flex flex-col items-center justify-center py-8 gap-3">
                  <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center">
                    <IconLoader2 className="h-7 w-7 text-primary animate-spin" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium">{t('scan_analyzing')}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{t('scan_analyzing_sub')}</p>
                  </div>
                </div>
              ) : scanSuccess ? (
                <div className="flex flex-col items-center justify-center py-8 gap-3">
                  <div className="h-14 w-14 rounded-full bg-green-100 flex items-center justify-center">
                    <IconCircleCheck className="h-7 w-7 text-green-600" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium text-green-700">{t('scan_success')}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{t('scan_success_sub')}</p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 gap-3">
                  <div className="h-14 w-14 rounded-full bg-primary/8 flex items-center justify-center">
                    <IconPhotoPlus className="h-7 w-7 text-primary/70" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium">{t('scan_upload')}</p>
                  </div>
                </div>
              )}

              {preview && !scanning && (
                <div className="absolute top-2 right-2">
                  <div className="relative group">
                    <img src={preview} alt="" className="h-10 w-10 rounded-md object-cover border shadow-sm" />
                    <button
                      type="button"
                      onClick={e => { e.stopPropagation(); setPreview(null); }}
                      className="absolute -top-1.5 -right-1.5 h-4 w-4 rounded-full bg-muted-foreground/80 text-white flex items-center justify-center"
                    >
                      <IconX className="h-2.5 w-2.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2">
              <Button type="button" variant="outline" size="sm" className="h-10 text-xs" disabled={scanning}
                onClick={e => { e.stopPropagation(); cameraInputRef.current?.click(); }}>
                <IconCamera className="h-3.5 w-3.5 mr-1" />{t('scan_camera_btn')}
              </Button>
              <Button type="button" variant="outline" size="sm" className="h-10 text-xs" disabled={scanning}
                onClick={e => { e.stopPropagation(); fileInputRef.current?.click(); }}>
                <IconUpload className="h-3.5 w-3.5 mr-1" />{t('scan_file_btn')}
              </Button>
              <Button type="button" variant="outline" size="sm" className="h-10 text-xs" disabled={scanning}
                onClick={e => {
                  e.stopPropagation();
                  if (fileInputRef.current) {
                    fileInputRef.current.accept = 'application/pdf,.pdf';
                    fileInputRef.current.click();
                    setTimeout(() => { if (fileInputRef.current) fileInputRef.current.accept = 'image/*,application/pdf'; }, 100);
                  }
                }}>
                <IconFileText className="h-3.5 w-3.5 mr-1" />{t('scan_doc_btn')}
              </Button>
            </div>

            <div className="relative">
              <Textarea
                placeholder={t('scan_text_placeholder')}
                value={aiText}
                onChange={e => {
                  setAiText(e.target.value);
                  const el = e.target;
                  el.style.height = 'auto';
                  el.style.height = Math.min(Math.max(el.scrollHeight, 56), 96) + 'px';
                }}
                onKeyDown={e => {
                  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && aiText.trim() && !scanning) {
                    e.preventDefault();
                    handleAiExtract();
                  }
                }}
                disabled={scanning}
                rows={2}
                className="pr-12 resize-none text-sm overflow-y-auto"
              />
              <button
                type="button"
                className="absolute right-2 top-2 h-8 w-8 inline-flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                disabled={scanning}
                onClick={async () => {
                  try {
                    const text = await navigator.clipboard.readText();
                    if (text) setAiText(prev => prev ? prev + '\n' + text : text);
                  } catch {}
                }}
                title={t('paste')}
              >
                <IconClipboard className="h-4 w-4" />
              </button>
            </div>
            {aiText.trim() && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full h-9 text-xs"
                disabled={scanning}
                onClick={() => handleAiExtract()}
              >
                <IconSparkles className="h-3.5 w-3.5 mr-1.5" />{t('scan_text_analyze')}
              </Button>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col min-h-0 min-w-0 max-sm:[&_input]:h-11">
          <div className="flex-1 overflow-y-auto overflow-x-hidden px-6 py-4 space-y-4 min-w-0">
            {(() => {
              const renderField = (k: string) => {
                const inlineHints = computedLayout.anchors[k] ?? [];
                const refs = applookupRefs[k] ?? [];
                // A field the plan gives to a TOOL. On CREATE it is not shown
                // at all — the value does not exist yet and typing one only
                // gets overwritten. On EDIT it stays a normal input with a
                // note: when a tool could not compose its value (a missing
                // ingredient), this is the only place to repair the record.
                if (SYSTEM_ASSIGNED.includes(k) && !recordId) {
                  return (
                    <div key={k} className="space-y-1.5 min-w-0">
                      <Label>{labelFor(k)}</Label>
                      <p className="text-sm text-muted-foreground">{t('assigned_by_system')}</p>
                    </div>
                  );
                }
                return (
                  <div key={k} className="space-y-1.5 min-w-0">
                    {fieldBlocks[k]}
                    {SYSTEM_ASSIGNED.includes(k) && (
                      <p className="text-xs text-muted-foreground">{t('assigned_by_system')}</p>
                    )}
                    {refs.map(({ lookupKey }) => {
                      // Show the live numeric value the formula will pull from
                      // the selected lookup target (e.g. "Monatspreis: 34,90 €"
                      // under the Tarif combobox). Hidden while no lookup is
                      // selected or the target field is non-numeric.
                      const v = resolveApplookupRef(k, lookupKey, fields as Record<string, unknown>, computedContext);
                      if (v === null) return null;
                      const lbl = APPLOOKUP_LABELS[k]?.[lookupKey] ?? lookupKey;
                      const text = formatSummaryValue(lookupKey, v);
                      return (
                        <div key={`alh-${k}-${lookupKey}`} className="flex items-center gap-1.5 pl-3 text-xs text-muted-foreground">
                          <span className="text-primary/70">→</span>
                          <span>{lbl}</span>
                          <span className="ml-auto font-medium tabular-nums text-foreground">{text}</span>
                        </div>
                      );
                    })}
                    {inlineHints.map((cKey) => {
                      const v = computedValues[cKey];
                      const text = formatSummaryValue(cKey, v);
                      if (text === '—') return null;
                      return (
                        <div key={cKey} className="flex items-center gap-1.5 pl-3 text-xs text-muted-foreground">
                          <span className="text-primary/70">→</span>
                          <span>{summaryLabel(cKey)}</span>
                          <span className="ml-auto font-medium tabular-nums text-foreground">{text}</span>
                        </div>
                      );
                    })}
                  </div>
                );
              };
              return orderedFields.map((item, idx) => {
                if (typeof item === 'string') return renderField(item);
                const cols = item.cols ?? `repeat(${item.row.length}, minmax(0, 1fr))`;
                return (
                  <div key={`row-${idx}`} className="grid gap-3" style={{ gridTemplateColumns: cols }}>
                    {item.row.map(renderField)}
                  </div>
                );
              });
            })()}
            {(computedLayout.aggregates.length > 0 || computedLayout.finalTotal) && (
              <div className="mt-6 pt-4 border-t border-border space-y-1.5">
                {computedLayout.aggregates.length > 0 && (
                  <dl className="space-y-1.5 pb-2">
                    {computedLayout.aggregates.map((k) => {
                      const userVal = (fields as Record<string, unknown>)[k];
                      const computed = computedValues[k];
                      const v = userVal !== undefined && userVal !== null && userVal !== '' ? userVal : computed;
                      return (
                        <div key={k} className="flex justify-between items-baseline gap-3">
                          <dt className="text-sm text-muted-foreground truncate">{summaryLabel(k)}</dt>
                          <dd className="text-sm font-medium tabular-nums whitespace-nowrap">{formatSummaryValue(k, v)}</dd>
                        </div>
                      );
                    })}
                  </dl>
                )}
                {computedLayout.finalTotal && (() => {
                  const k = computedLayout.finalTotal;
                  const userVal = (fields as Record<string, unknown>)[k];
                  const computed = computedValues[k];
                  const v = userVal !== undefined && userVal !== null && userVal !== '' ? userVal : computed;
                  // Innere Border nur wenn aggregates existieren — sonst hätten wir
                  // zwei direkt aufeinanderfolgende Striche (Outer + Inner) mit nur
                  // einer Aggregat-Zeile dazwischen → zu viel visuelles Rauschen.
                  const sep = computedLayout.aggregates.length > 0 ? 'pt-3 border-t border-border' : 'pt-1';
                  return (
                    <div className={`flex justify-between items-baseline gap-3 ${sep}`}>
                      <span className="text-base font-semibold text-foreground">{summaryLabel(k)}</span>
                      <span className="text-lg font-bold tabular-nums whitespace-nowrap text-foreground">{formatSummaryValue(k, v)}</span>
                    </div>
                  );
                })()}
              </div>
            )}
            {showErrors && missingRequired.length > 0 && (
              <p className="text-xs text-destructive flex items-center gap-1.5" role="alert">
                <IconAlertCircle className="h-3.5 w-3.5 shrink-0" />
                {t('missing_required')}
              </p>
            )}
            {recordId && (
              <div className="pt-2 border-t border-border">
                <AttachmentsSection appId={APP_IDS.ABSTIMMUNG_UND_FRAGEBOGEN} recordId={recordId} />
              </div>
            )}
          </div>
          {submitError && (
            <div className="flex items-start gap-2 border-t border-destructive/20 bg-destructive/10 px-6 py-2.5 text-sm text-destructive" role="alert">
              <IconAlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
              <span className="min-w-0 break-words">{submitError}</span>
            </div>
          )}
          <DialogFooter className="sticky bottom-0 border-t bg-background/95 backdrop-blur px-6 py-3 gap-2 max-sm:flex-row">
            <Button type="button" variant="outline" onClick={onClose} className="max-sm:h-12 max-sm:flex-1 max-sm:text-base">{t('cancel')}</Button>
            <Button
              type="submit"
              className="max-sm:h-12 max-sm:flex-1 max-sm:text-base"
              disabled={saving || !isDirty || (showErrors && missingRequired.length > 0)}
            >
              {saving ? t('saving') : defaultValues ? t('save') : t('create')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
    {createEntwuerfeStadtparkOpen && (
      <EntwuerfeStadtparkDialog
        open={createEntwuerfeStadtparkOpen}
        onClose={() => setCreateEntwuerfeStadtparkOpen(false)}
        onSubmit={async (newFields) => {
          const result = await LivingAppsService.createEntwuerfeStadtparkEntry(newFields as any) as { id?: string };
          if (result?.id) {
            const newRec = { record_id: result.id, fields: newFields } as unknown as EntwuerfeStadtpark;
            setExtraEntwuerfeStadtpark(prev => [...prev, newRec]);
            const url = createRecordUrl(APP_IDS.ENTWUERFE_STADTPARK, result.id);
            setFields(prev => ({ ...prev, [createEntwuerfeStadtparkField]: url } as any));
          }
          setCreateEntwuerfeStadtparkOpen(false);
        }}
        defaultValues={createEntwuerfeStadtparkInitial
          ? ({ titel: createEntwuerfeStadtparkInitial } as any)
          : undefined}
      />
    )}
    </>
  );
}