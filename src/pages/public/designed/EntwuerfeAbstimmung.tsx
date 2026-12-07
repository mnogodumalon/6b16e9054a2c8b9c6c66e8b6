// Generated from the plan — the page „entwuerfe-abstimmung“: its workings are the hook, its look the block list.
import { DesignedPage, type BlockDrawers } from '@/components/public/DesignedPage';
import { DesignedEntry } from '@/components/public/DesignedEntry';
import { PAGE_BLOCKS } from '@/config/designs';
import { useEntwuerfeAbstimmungPage } from '@/lib/journey/pages/EntwuerfeAbstimmung';

// the drawers of the block types this page has — nothing else is loaded with it
const DRAW = { entry: DesignedEntry } as unknown as BlockDrawers;

export default function EntwuerfeAbstimmung() {
  return <DesignedPage slug="entwuerfe-abstimmung" blocks={PAGE_BLOCKS['entwuerfe-abstimmung']} page={useEntwuerfeAbstimmungPage()} draw={DRAW} />;
}
