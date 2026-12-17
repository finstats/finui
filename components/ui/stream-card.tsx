import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { say } from '../../lib/i18n';
import type { IconName } from '../../lib/icons';
import { Picture } from '../../lib/picture';
import { Icon } from './icon';

/** ['Player', 'Firefox']; a falsy one is left out. */
export type StreamFact = [label: ReactNode, value: ReactNode] | null | false;

export interface StreamCardProps extends Omit<HTMLAttributes<HTMLElement>, 'title' | 'children'> {
  title: ReactNode;
  /** Makes the title a link. */
  href?: string | null;
  /** A second line under the title, and the icon before it. */
  sub?: ReactNode;
  subIcon?: IconName;
  /** Who is watching. */
  who?: ReactNode;
  paused?: boolean;
  poster?: ReactNode;
  /** The address of a picture drawn dimmed behind the details. */
  art?: string | null;
  /** What stands in the corner: the tile of the app that plays it. */
  tile?: ReactNode;
  /** What plays it and how, where from: groups of facts, a gap between the groups. */
  facts?: StreamFact[][];
  /** When it ends: "ETA: 21:40". */
  eta?: ReactNode;
  /** The position in words: "45:58 / 1:45:00". */
  time?: ReactNode;
  /** How far it has got, from 0 to 1, and how far ahead a conversion is. */
  progress?: number;
  buffer?: number | null;
}

const clamp = (share: number) => Math.max(0, Math.min(1, share || 0));

/** One stream as it plays: what plays it and how over its art, how far it has got, the title and who is watching. */
export function StreamCard({
  title, href, sub, subIcon, who, paused, poster, art, tile, facts = [], eta, time, progress = 0, buffer, className, ...props
}: StreamCardProps) {
  return (
    <article {...props} className={cn('fui-stream-card', className)}>
      <div className="fui-stream-card__panel">
        <Picture className="fui-stream-card__art" src={art} />
        {poster && <div className="fui-stream-card__poster">{poster}</div>}
        <div className="fui-stream-card__details">
          {facts.map((group, i) => <FactGroup key={i} facts={group} />)}
        </div>
        {tile && <div className="fui-stream-card__tile">{tile}</div>}
        <div className="fui-stream-card__when">
          {eta && <span>{eta}</span>}
          <span className="fui-stream-card__time">{time}</span>
        </div>
      </div>

      <div
        className="fui-stream-card__bar"
        role="progressbar"
        aria-label={say('stream_card.progress', 'How far it has got')}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(clamp(progress) * 100)}
      >
        {buffer != null && <span className="fui-stream-card__buffer" style={{ width: `${clamp(buffer) * 100}%` }} />}
        <span className="fui-stream-card__fill" style={{ width: `${clamp(progress) * 100}%` }} />
      </div>

      <div className="fui-stream-card__foot">
        <div className="fui-stream-card__title">
          <Icon name={paused ? 'pause' : 'play'} size={13} />
          {href ? <a href={href}>{title}</a> : <span>{title}</span>}
        </div>
        {sub && (
          <div className="fui-stream-card__sub">
            {subIcon && <Icon name={subIcon} size={13} />}
            <span>{sub}</span>
          </div>
        )}
        {who && <div className="fui-stream-card__who">{who}</div>}
      </div>
    </article>
  );
}

function FactGroup({ facts }: { facts: StreamFact[] }) {
  return (
    <dl className="fui-stream-card__facts">
      {facts.map((fact, i) => fact && <StreamFactPair key={i} label={fact[0]} value={fact[1]} />)}
    </dl>
  );
}

function StreamFactPair({ label, value }: { label: ReactNode; value: ReactNode }) {
  return (
    <>
      <dt>{label}</dt>
      <dd title={typeof value === 'string' ? value : undefined}>{value}</dd>
    </>
  );
}

/** A grid of stream cards. */
export function StreamCards({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div {...props} className={cn('fui-stream-card__grid', className)} />;
}
