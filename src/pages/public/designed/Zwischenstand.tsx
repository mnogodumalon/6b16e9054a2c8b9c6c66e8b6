// Generated from the plan — the page „zwischenstand“: its workings are the hook, its look the block list.
import { DesignedPage, type BlockDrawers } from '@/components/public/DesignedPage';
import { DesignedList } from '@/components/public/DesignedList';
import { DesignedDisplay } from '@/components/public/DesignedDisplay';
import { PAGE_BLOCKS } from '@/config/designs';
import { useZwischenstandPage } from '@/lib/journey/pages/Zwischenstand';

// the drawers of the block types this page has — nothing else is loaded with it
const DRAW = { list: DesignedList, display: DesignedDisplay } as unknown as BlockDrawers;

export default function Zwischenstand() {
  return <DesignedPage slug="zwischenstand" blocks={PAGE_BLOCKS['zwischenstand']} page={useZwischenstandPage()} draw={DRAW} />;
}
