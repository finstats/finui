import { useCallback, useEffect, useRef } from 'react';

// What says somebody is scrolling a frame: the wheel, a press (the scrollbar too), a touch, a key.
const STARTS = ['wheel', 'pointerdown', 'touchstart', 'keydown'] as const;

/**
 * Frames that scroll as one. The one being scrolled leads (under the pointer, or last given a wheel, a press, a touch or a
 * key) and only its scrolling moves the others: a follower's own scroll event arrives a frame late, and letting it lead
 * pulled a smooth scroll back at every step. Answers what a frame's window is given to; that answers how it leaves.
 */
export function useLinkedScroll(linked: boolean): (frame: Window) => () => void {
  const frames = useRef(new Set<Window>());
  const leader = useRef<Window | null>(null);
  const on = useRef(linked);

  useEffect(() => {
    on.current = linked;
    const [first] = frames.current;
    if (linked && first) align(frames.current, leader.current ?? first);
  }, [linked]);

  return useCallback((frame) => {
    const lead = () => { leader.current = frame; };
    const onScroll = () => {
      if (!on.current) return;
      leader.current ??= frame;
      if (leader.current === frame) align(frames.current, frame);
    };

    frames.current.add(frame);
    frame.addEventListener('scroll', onScroll, { passive: true });
    for (const start of STARTS) frame.addEventListener(start, lead, { passive: true, capture: true });
    // The frame's element is in this page, and hears the pointer come over it.
    const element = frame.frameElement;
    element?.addEventListener('pointerenter', lead);

    // Its window goes with the frame, and its own listeners with that.
    return () => {
      element?.removeEventListener('pointerenter', lead);
      frames.current.delete(frame);
      if (leader.current === frame) leader.current = null;
    };
  }, []);
}

/** Every frame where `from` is. */
function align(frames: Iterable<Window>, from: Window) {
  const { scrollX: left, scrollY: top } = from;
  for (const frame of frames) {
    if (frame !== from && (frame.scrollX !== left || frame.scrollY !== top)) frame.scrollTo({ left, top, behavior: 'instant' });
  }
}
