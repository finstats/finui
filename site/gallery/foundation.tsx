import type { MouseEvent } from 'react';
import { AnimatedIcon } from '@/components/ui/animated-icon';
import { animatedSvg } from '@/components/ui/animated-icon.svg';
import motionCss from '@/components/ui/animated-icon.css?source';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { PageHeader } from '@/components/ui/page-header';
import { Swatch } from '@/components/ui/swatch';
import { iconNames, iconSvg, type IconName } from '@/lib/icons';
import tokensCss from '@/tokens.css?source';
import type { Scheme } from '../theme';
import { Frames, useView, ViewSwitch } from './frames';

const COLOURS = [...tokensCss.matchAll(/^\s*(--[a-z0-9-]+):\s*light-dark\(/gm)].map((m) => m[1]!);
const ICONS = iconNames();

/** What everything is drawn from: the tokens and the icons. */
export function Foundation({ scheme }: { scheme: Scheme }) {
  const [view, setView] = useView();
  return (
    <div className="site-page">
      <PageHeader
        title="Foundation"
        sub="Every colour is a token, and every token names its light and its dark value in one declaration. The icons are lib/icons.ts; numbers and initials are lib/format.ts."
        right={<ViewSwitch view={view} onView={setView} />}
      />
      <Card title={`Colour tokens (${COLOURS.length})`}>
        <Frames view={view} scheme={scheme}>
          <div className="demo-swatches">
            {COLOURS.map((token) => (
              <div key={token} className="demo-swatch">
                <Swatch colours={[`var(${token})`]} />
                <span className="mono muted">{token}</span>
              </div>
            ))}
          </div>
        </Frames>
      </Card>
      <Card
        title={`Icons (${ICONS.length})`}
        sub="Each icon twice: as it stands still (Icon), and as it moves (AnimatedIcon), drawn in, doing what it is about and drawn out again. Each is a file of its own too, still or moving: svg and animated save it, and the site serves them all at icons/<name>.svg and icons/animated/<name>.svg."
      >
        <Frames view={view} scheme={scheme}>
          <ul className="demo-icons">
            {ICONS.map((name) => <IconEntry key={name} name={name} />)}
          </ul>
        </Frames>
      </Card>
    </div>
  );
}

function IconEntry({ name }: { name: IconName }) {
  return (
    <li className="demo-icon" title={name} data-icon={name}>
      <span className="demo-icon__still"><Icon name={name} size={20} /></span>
      <span className="demo-icon__moving"><AnimatedIcon name={name} size={20} /></span>
      <span className="demo-icon__about">
        <span className="mono muted">{name}</span>
        <span className="demo-icon__files">
          <SaveIcon file={`${name}.svg`} title={`${name} as an SVG`} svg={() => iconSvg(name)!}>svg</SaveIcon>
          <SaveIcon file={`${name}-animated.svg`} title={`${name} as an SVG that moves`} svg={() => animatedSvg(name, motionCss)!}>animated</SaveIcon>
        </span>
      </span>
    </li>
  );
}

/** An icon as a file to keep: made as it is pressed, so its address is there before the browser follows it. */
function SaveIcon({ file, title, svg, children }: { file: string; title: string; svg: () => string; children: string }) {
  function make(event: MouseEvent<HTMLAnchorElement>) {
    const url = URL.createObjectURL(new Blob([svg()], { type: 'image/svg+xml' }));
    event.currentTarget.href = url;
    setTimeout(() => URL.revokeObjectURL(url), 10_000);   // long enough for the download to take it
  }
  return <a className="mono" href="#" download={file} title={title} onClick={make}>{children}</a>;
}
