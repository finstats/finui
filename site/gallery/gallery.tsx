import { useEffect, useState, type ReactNode } from 'react';
import { COMPONENTS } from 'finui:components';
import { IconMotion } from '@/components/ui/animated-icon';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { Toaster } from '@/components/ui/toast';
import { Tooltip } from '@/components/ui/tooltip';
import { BLOCKS } from '@/blocks';
import { SiteBar } from '../site-bar';
import { useTheme, type Scheme } from '../theme';
import { BlockPage } from './block-page';
import { ComponentPage } from './component-page';
import { Foundation } from './foundation';
import { BlockIndex, ComponentIndex } from './indexes';
import { Landing } from './landing';
import { nameOf } from './names';

const keyInAddress = () => location.hash.replace(/^#\/?/, '');

/** The page the address names: '' the landing, 'blocks', 'stat-tile', 'block-calendar'. */
function usePage(): string {
  const [page, setPage] = useState(keyInAddress);
  useEffect(() => {
    const follow = () => {
      setPage(keyInAddress());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', follow);
    return () => window.removeEventListener('hashchange', follow);
  }, []);
  return page;
}

interface Route {
  title: string;
  /** The bar's link that is open. */
  section: string;
  view: ReactNode;
}

function routeOf(page: string, scheme: Scheme): Route {
  const component = COMPONENTS.find((c) => c.name === page);
  if (component) return { title: nameOf(page), section: 'components', view: <ComponentPage key={page} component={component} scheme={scheme} /> };

  const block = BLOCKS.find((b) => `block-${b.key}` === page);
  if (block) return { title: block.name, section: 'blocks', view: <BlockPage key={page} block={block} scheme={scheme} /> };

  switch (page) {
    case 'foundation': return { title: 'Foundation', section: page, view: <Foundation scheme={scheme} /> };
    case 'components': return { title: 'Components', section: page, view: <ComponentsPage /> };
    case 'blocks': return { title: 'Blocks', section: page, view: <BlocksPage /> };
    default: return { title: '', section: page, view: <Landing scheme={scheme} /> };
  }
}

function ComponentsPage() {
  return (
    <div className="site-page">
      <PageHeader
        title="Components"
        sub={`${COMPONENTS.length} of them, each with an example to play with, what it is for and what it is not.`}
      />
      <ComponentIndex />
    </div>
  );
}

function BlocksPage() {
  return (
    <div className="site-page">
      <PageHeader title="Blocks" sub="Components put together, with switches for what goes in and the file that draws it." />
      <BlockIndex />
    </div>
  );
}

/** What floats over every page, drawn once for all of it. The example of each of the two draws its own, as an app would. */
function Floating({ page }: { page: string }) {
  return (
    <>
      {page !== 'tooltip' && <Tooltip />}
      {page !== 'toast' && <Toaster />}
    </>
  );
}

export function Gallery() {
  const theme = useTheme();
  const page = usePage();
  const { title, section, view } = routeOf(page, theme.scheme);

  useEffect(() => { document.title = title ? `${title} · FinUI` : 'FinUI'; }, [title]);

  return (
    <>
      <Button href="#main" className="site-skip" onClick={(e) => { e.preventDefault(); document.getElementById('main')!.focus(); }}>
        Skip to the page
      </Button>
      <SiteBar current={section} theme={theme.choice} onTheme={theme.choose} />
      <main className="site-main" id="main" tabIndex={-1}>
        <div className="site-slot">{view}</div>
      </main>
      <footer className="site-foot muted">
        FinUI is free software under the GNU GPL v3. Its fonts are under the SIL Open Font License.
      </footer>
      <IconMotion />
      <Floating page={page} />
    </>
  );
}
