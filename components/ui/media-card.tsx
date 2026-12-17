import { Children, isValidElement, type AnchorHTMLAttributes, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../lib/cn';

export interface MediaCardProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'children'> {
  /** Where it leads; without one (a title that is gone) the card is no link. */
  href?: string | null;
  /** A <Poster size="grid">. */
  poster: ReactNode;
  name: ReactNode;
  /** A line under the name. */
  sub?: ReactNode;
}

/** A title as its poster with its name and a line under it, the whole card a link. */
export function MediaCard({ href, poster, name, sub, className, ...props }: MediaCardProps) {
  return (
    <a {...props} href={href ?? undefined} className={cn('fui-media-card', className)}>
      {poster}
      <span className="fui-media-card__name">{name}</span>
      <span className="fui-media-card__sub">{sub}</span>
    </a>
  );
}

/** A list of cards in a grid, as many to a row as the width allows. Each child is an item of it. */
export function MediaGrid({ className, children, ...props }: HTMLAttributes<HTMLUListElement>) {
  return (
    <ul {...props} className={cn('fui-media-card__grid', className)}>
      {Children.toArray(children).map((card, i) => <li key={isValidElement(card) ? card.key : i}>{card}</li>)}
    </ul>
  );
}
