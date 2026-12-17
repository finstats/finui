import { PageHeader } from '@/components/ui/page-header';
import { Segmented } from '@/components/ui/segmented';
import { StatTile, StatTiles } from '@/components/ui/stat-tile';
import { BLOCKS, type BlockEntry } from '@/blocks';

const RANGES = [{ value: '7', label: '7 days' }, { value: '30', label: '30 days' }, { value: '90', label: '90 days' }];
const BEFORE = 'vs the 30 days before';

/** What FinUI create draws its preview with: every block in each of the ways it shows itself, as a wall of cards, under
 *  the overview a page of FinStats opens on. Every colour, corner, gap, font and line in it is the stylesheet's, as
 *  somebody who fetches that stylesheet will see it. */
export function PreviewPage() {
  return (
    <main className="pv">
      <PageHeader
        title="Overview"
        sub="The last 30 days on this server"
        right={<Segmented label="Range" size="sm" options={RANGES} defaultValue="30" />}
      />
      <StatTiles>
        <StatTile label="Watch time" value="312h" current={312} previous={268} vsLabel={BEFORE} />
        <StatTile label="Plays" value="1,284" current={1284} previous={1330} vsLabel={BEFORE} />
        <StatTile label="People" value="6" current={6} previous={6} vsLabel={BEFORE} />
        <StatTile label="Last played" value="just now" hint="Big Buck Bunny" />
      </StatTiles>
      <div className="pv-masonry">
        {BLOCKS.filter((block) => !block.wide).map((block) => <Ways key={block.key} block={block} />)}
      </div>
      {BLOCKS.filter((block) => block.wide).map((block) => <Ways key={block.key} block={block} />)}
    </main>
  );
}

/** A block in each of the ways the preview shows it. */
function Ways({ block: { Block, preview } }: { block: BlockEntry }) {
  return preview.map((options, i) => <Block key={i} {...options} />);
}
