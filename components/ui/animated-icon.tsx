import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { cn } from '../../lib/cn';
import { iconShapes } from '../../lib/icons';
import { cssName, isAnimated, plan, styleOf } from './animated-icon.motions';
import { Icon, type IconProps } from './icon';

/** What can be pressed: an icon inside one of these moves when it is pointed at or focused. */
export const PRESSABLE = [
  'a[href]', 'button', 'summary', 'label', '[role="button"]', '[role="link"]', '[role="tab"]', '[role="menuitem"]',
  '[role="option"]', '[role="switch"]', '[role="checkbox"]', '[role="radio"]',
].join(', ');

/** Loop: for ever. Hover: once each time it, or what holds it, is pointed at or focused. Once: drawn in, its act, and it stays. */
export type Play = 'loop' | 'hover' | 'once';

export interface AnimatedIconProps extends Omit<IconProps, 'children' | 'ref'> {
  play?: Play;
  /** What it means, for an icon that stands alone; without one it is hidden from screen readers, as <Icon> is. */
  label?: string;
  /** Something is under way: an icon that turns (refresh, settings…) keeps turning, pointed at or not, and ends its turn
   *  when it is over. */
  busy?: boolean;
}

/** An icon that moves: drawn in stroke by stroke, doing what it is about, drawn out and again. At rest it is the static icon. */
export function AnimatedIcon({ name, play = 'loop', label, busy = false, className, ...props }: AnimatedIconProps) {
  const svg = useRef<SVGSVGElement>(null);
  const turn = useTurn(svg, busy);
  const shapes = iconShapes(name);
  const parts = plan(name, shapes.length);

  return (
    <Icon
      ref={svg}
      name={name}
      className={cn(className, classesOf(play), turn === 'turning' && 'is-busy', turn === 'rested' && 'fui-animated-icon--rested')}
      {...(label && { 'aria-hidden': undefined, role: 'img', 'aria-label': label })}
      {...props}
    >
      {shapes.map(({ tag: Shape, attributes }, i) => (
        <Shape
          key={i}
          {...attributes}
          pathLength="1"
          data-act={parts[i]!.act ?? undefined}
          style={styleOf(parts[i]!, i) as CSSProperties}
        />
      ))}
    </Icon>
  );
}

const classesOf = (play: Play) => cn('fui-animated-icon', play !== 'loop' && `fui-animated-icon--${play}`);
const holderOf = (svg: Element): Element => svg.parentElement?.closest(PRESSABLE) ?? svg;

/**
 * Whether the icon turns: while it is busy, and then until the turn it is in is done, so it stops upright rather than
 * snapping back. Pressed, it is still pointed at by then: that is not a new hover, so it rests until the pointer or the
 * focus leaves.
 */
function useTurn(svg: RefObject<SVGSVGElement | null>, busy: boolean): 'still' | 'turning' | 'rested' {
  const [state, setState] = useState<'still' | 'turning' | 'rested'>('still');

  useEffect(() => {
    if (busy) return setState('turning');
    if (state !== 'turning' || !svg.current) return;

    const holder = holderOf(svg.current);
    const stop = () => setState(holder.matches(':hover, :focus-visible') ? 'rested' : 'still');
    const running = (shape: Element) => shape.getAnimations().find((animation) => animation.playState === 'running');
    const shape = [...svg.current.querySelectorAll('[data-act="spin"]')].find(running);
    if (!shape) return stop();

    // Should the turn's end never be told (a hidden tab), it is taken to be over after a turn's length.
    const overdue = setTimeout(stop, (Number(running(shape)?.effect?.getTiming().duration) || 0) + 100);
    shape.addEventListener('animationiteration', stop);
    return () => {
      clearTimeout(overdue);
      shape.removeEventListener('animationiteration', stop);
    };
  }, [svg, busy, state]);

  useEffect(() => {
    if (state !== 'rested' || !svg.current) return;
    const holder = holderOf(svg.current);
    const wake = () => setState('still');
    holder.addEventListener('pointerleave', wake);
    holder.addEventListener('focusout', wake);
    return () => {
      holder.removeEventListener('pointerleave', wake);
      holder.removeEventListener('focusout', wake);
    };
  }, [svg, state]);

  return busy ? 'turning' : state;
}

/** Every <Icon> in something pressable, anywhere in the page, moves when it is pointed at. One of it, at the app's root. */
export function IconMotion() {
  useEffect(() => animateWithin(document.body), []);
  return null;
}

const ICON = 'svg.icon[data-icon]';

/**
 * Every icon inside something pressable under `root` moves, once on hover unless told otherwise: the ones there now and
 * the ones that arrive later. An icon among words stays still. Answers a function that stops looking for new ones.
 *
 * It only adds to what <Icon> drew, and adds it again when a render takes it away: a changed className rewrites the whole
 * attribute, and a changed name brings new shapes.
 */
export function animateWithin(root: Element, { play = 'hover' }: { play?: Play } = {}): () => void {
  const consider = (icon: Element) => {
    if (icon.parentElement?.closest(PRESSABLE)) animate(icon as SVGSVGElement, play);
  };
  const sweep = (node: Node) => {
    if (!(node instanceof Element)) return;
    if (node.matches(ICON)) consider(node);
    else node.querySelectorAll(ICON).forEach(consider);
  };

  sweep(root);
  const watch = new MutationObserver((records) => {
    for (const { type, target, addedNodes } of records) {
      if (type === 'childList') addedNodes.forEach(sweep);
      else if ((target as Element).matches(ICON)) consider(target as Element);
    }
  });
  watch.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'data-icon'] });
  return () => watch.disconnect();
}

/** Makes an icon that stands in a page an animated one; one that is already, or that FinUI has no motion for, is left as it is. */
function animate(svg: SVGSVGElement, play: Play) {
  const name = svg.dataset.icon ?? '';
  if (!isAnimated(name)) return;
  if (!svg.classList.contains('fui-animated-icon')) svg.classList.add(...classesOf(play).split(' '));

  const shapes = [...svg.children] as SVGElement[];
  if (shapes[0]?.hasAttribute('pathLength')) return;
  plan(name, shapes.length).forEach((part, i) => {
    const shape = shapes[i]!;
    shape.setAttribute('pathLength', '1');
    if (part.act) shape.dataset.act = part.act;
    for (const [key, value] of Object.entries(styleOf(part, i))) shape.style.setProperty(cssName(key), String(value));
  });
}
