/**
 * widgets/JoinQr.tsx — the plan's public pages as BOUND QR codes and links.
 *
 * @since 2026-11-26 (a QR view asked for its page by an entity the page has no link to and
 *        read „noch nicht veröffentlicht“ over a published page)
 *
 * GENERATED FROM THE PLAN — one component and one hook per public page, already tied to
 * its page. Place it; never name an entity or a slug, never call PublicPageQr or
 * usePublicPageLink yourself for a page listed here:
 *   <EntwuerfeAbstimmungQr size="34vh" />   → #/public/entwuerfe-abstimmung (one link for everybody)
 *   <ZwischenstandQr size="34vh" />   → #/public/zwischenstand (one link for everybody)
 * Every component takes the QR's own props (size, showLink, linkClassName …).
 */
import { PublicPageQr, usePublicPageLink, type PublicPageQrProps } from '@/components/widgets/PublicPageQr';

type QrProps = Omit<PublicPageQrProps, 'entity' | 'recordId' | 'page'>;
type ForRecord = QrProps & { recordId: string | null | undefined };

/** „entwuerfe-abstimmung“ — one link for everybody — Bürgerinnen und Bürger sehen die Entwürfe mit Bild und Kurzbeschreibung, wählen einen ersten und optional einen zweiten Favoriten und füllen danach den anonymen */
export function EntwuerfeAbstimmungQr(qr: QrProps) {
  return <PublicPageQr entity="" recordId={null} page="entwuerfe-abstimmung" {...qr} />;
}
export function useEntwuerfeAbstimmungLink() {
  return usePublicPageLink('', null, 'entwuerfe-abstimmung');
}

/** „zwischenstand“ — one link for everybody — Zeigt als Balken, wie viele Stimmen jeder Entwurf als erster und als zweiter Favorit hat. Freitexte und Fragebogenantworten werden nicht gezeigt. */
export function ZwischenstandQr(qr: QrProps) {
  return <PublicPageQr entity="" recordId={null} page="zwischenstand" {...qr} />;
}
export function useZwischenstandLink() {
  return usePublicPageLink('', null, 'zwischenstand');
}
