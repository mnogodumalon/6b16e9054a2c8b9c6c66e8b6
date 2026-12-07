import type { EnrichedAbstimmungUndFragebogen } from '@/types/enriched';
import type { AbstimmungUndFragebogen, EntwuerfeStadtpark } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import { displayPart } from '@/lib/journey/rules';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function resolveDisplay(url: unknown, map: Map<string, any>, ...fields: string[]): string {
  if (!url) return '';
  const id = extractRecordId(url);
  if (!id) return '';
  const r = map.get(id);
  if (!r) return '';
  return fields.map(f => displayPart(r.fields[f])).filter(Boolean).join(' ').trim();
}

interface AbstimmungUndFragebogenMaps {
  entwuerfeStadtparkMap: Map<string, EntwuerfeStadtpark>;
}

export function enrichAbstimmungUndFragebogen(
  abstimmungUndFragebogen: AbstimmungUndFragebogen[],
  maps: AbstimmungUndFragebogenMaps
): EnrichedAbstimmungUndFragebogen[] {
  return abstimmungUndFragebogen.map(r => ({
    ...r,
    erster_favoritName: resolveDisplay(r.fields.erster_favorit, maps.entwuerfeStadtparkMap, 'titel'),
    zweiter_favoritName: resolveDisplay(r.fields.zweiter_favorit, maps.entwuerfeStadtparkMap, 'titel'),
  }));
}
