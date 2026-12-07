/**
 * useEntwuerfeAbstimmungPage — the workings of the public page „entwuerfe-abstimmung“, generated from the plan.
 *
 * Bürgerinnen und Bürger sehen die Entwürfe mit Bild und Kurzbeschreibung, wählen einen ersten und optional einen zweiten Favoriten und füllen danach den anonymen Fragebogen aus. Namen und E-Mails werden nicht erfasst. Nur nach „Nie“ wird der Grund gefragt, nur nach „Mit Kindern“ die Altersgruppe der Kinder. Wünsche, eigene Altersgruppe und Postleitzahl sind freiwillig.
 *
 * A surface draws what this returns and nothing else: it loads no config, makes no port,
 * reads no link and sends nothing itself.
 *
 *   const page = useEntwuerfeAbstimmungPage();
 *   switch (page.state) { case 'open': …; case 'sent': …; case 'empty': …; … }
 *
 * States: loading · unavailable (not published, or it could not be read — `retry`) ·
 * missing-link (opened without its record, or the record is gone) · empty (nothing to answer
 * right now) · open (the visitor makes the entry) · sent (just sent — `entry.another()`).
 */
import type { JourneyRecord } from '@/lib/journey';
import { usePublicEntry, type PublicEntryView } from '@/lib/journey/usePublicEntry';
import type { EntityKey } from '@/lib/journey/rules';
import type { PublicPageBase } from '@/lib/journey/usePublicPage';
import { frameHeading, frameState, usePageFacts, usePageFrame } from '@/lib/journey/pageFrame';
import { ENTRIES } from '@/config/entries';

export const EntwuerfeAbstimmungSlug = 'entwuerfe-abstimmung';

export type EntwuerfeAbstimmungState = 'loading' | 'unavailable' | 'missing-link' | 'empty' | 'open' | 'sent';
export type EntwuerfeAbstimmungFactKey = never;

export interface EntwuerfeAbstimmungFact {
  key: EntwuerfeAbstimmungFactKey;
  /** the field's label in the structure */
  label: string;
  /** the value as text (dates and choices formatted); never empty — an empty field is no fact */
  text: string;
}

export interface EntwuerfeAbstimmungPage {
  state: EntwuerfeAbstimmungState;
  /** the link record's name, else the page's own title */
  heading: string;
  /** the page's sentence under the heading (the owner's words, Seitenverwaltung) */
  lead: string;
  /** what the page says about its link record, in the plan's order; only filled fields */
  facts: EntwuerfeAbstimmungFact[];
  fact(key: EntwuerfeAbstimmungFactKey): string;
  /** the link record, once read */
  record: JourneyRecord | null;
  /** the entry: the shown record, the visitor's input and send, what was sent, the entries so far */
  entry: PublicEntryView;
  retry(): void;
  base: PublicPageBase;
}

const FACTS: Array<{ key: EntwuerfeAbstimmungFactKey; label: string }> = [];
const HEAD: EntityKey | null = null;
/** the design's steps: the visitor fields each step asks — [] = one card (checked against the page before the code) */
const STEPS: string[][] = [["zweiter_favorit", "nutzungshaeufigkeit", "grund_nichtnutzung"], ["begleitung", "altersgruppe_kinder"], ["wuensche", "eigene_altersgruppe", "postleitzahl"]];
/** the design's last step „Alles richtig?“ before the send */
const REVIEW = false;

export function useEntwuerfeAbstimmungPage(): EntwuerfeAbstimmungPage {
  // the frame (base, door, link record, facts), then the page's one section with its send
  const frame = usePageFrame(EntwuerfeAbstimmungSlug, HEAD);
  const { base, record } = frame;
  const entry = usePublicEntry({ port: base.port, spec: ENTRIES[EntwuerfeAbstimmungSlug], linkedId: base.linkedId, draftKey: EntwuerfeAbstimmungSlug, steps: STEPS, review: REVIEW });
  const { facts, fact } = usePageFacts(record, FACTS);
  const state: EntwuerfeAbstimmungState = frameState(base, frame.head)
    ?? (entry.status === 'loading' ? 'loading'
      : entry.status === 'error' ? 'unavailable'
        : entry.status === 'done' ? 'sent'
          : entry.status === 'empty' ? 'empty' : 'open');
  return {
    state,
    heading: frameHeading(base, record, null),
    lead: base.description,
    facts,
    fact,
    record,
    entry,
    retry: () => { frame.reloadHead(); entry.reload(); },
    base,
  };
}
