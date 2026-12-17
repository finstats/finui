import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { stylesheetAddress } from './addresses';
import type { Scheme } from './theme';

// A document of its own, in standards mode. Its markup is this constant and never anything else.
const EMPTY = '<!doctype html><html lang="en"><head><meta charset="utf-8"></head><body></body></html>';

interface PreviewFrameProps {
  title: string;
  className?: string;
  scheme: Scheme;
  /** The look's tokens, after FinUI's own. */
  look: string;
  /** The stylesheets of what is drawn in it, beside FinUI's. */
  layout: string;
  bodyClassName?: string;
  /** Its window, once it has one; what it answers is called when the frame goes. */
  onWindow?: (window: Window) => void | (() => void);
  children: ReactNode;
}

/** A page drawn in a look. A look cannot be put on a part of a page (a token made from another is worked out where it is
 *  set), so it is a document of its own that wears FinUI's stylesheet and the look's tokens. It is a picture of a page:
 *  its links and its forms go nowhere. */
export function PreviewFrame({ title, className, scheme, look, layout, bodyClassName, onWindow, children }: PreviewFrameProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [page, setPage] = useState<Document | null>(null);

  useEffect(() => {
    if (page) page.documentElement.dataset.theme = scheme;
  }, [page, scheme]);

  useEffect(() => {
    if (!page) return;
    page.body.className = bodyClassName ?? '';
    const stay = (event: Event) => {
      if ((event.target as Element).closest('a[href], button[type=submit]')) event.preventDefault();
    };
    page.addEventListener('click', stay);
    return () => page.removeEventListener('click', stay);
  }, [page, bodyClassName]);

  useEffect(() => (page?.defaultView ? onWindow?.(page.defaultView) : undefined), [page, onWindow]);

  return (
    <>
      <iframe ref={frame} title={title} className={className} srcDoc={EMPTY} onLoad={() => setPage(frame.current!.contentDocument)} />
      {page && createPortal(
        <>
          <link rel="stylesheet" href={stylesheetAddress()} />
          <style>{layout}</style>
          <style data-preset="">{look}</style>
        </>,
        page.head,
      )}
      {page && createPortal(children, page.body)}
    </>
  );
}
