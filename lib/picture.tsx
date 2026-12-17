import { useState, type ReactNode } from 'react';

export interface PictureProps {
  /** Its address; without one, the fallback. */
  src?: string | null;
  className?: string;
  /** What stands in for it when there is none, or it fails to load. */
  fallback?: ReactNode;
}

/** A picture that is decoration beside a name: loaded when it nears the screen, never shown broken. */
export function Picture({ src, className, fallback = null }: PictureProps) {
  // Which address failed, not that one did: another address gets its own chance.
  const [failed, setFailed] = useState<string | null>(null);
  if (!src || src === failed) return fallback;
  return <img className={className} loading="lazy" decoding="async" src={src} alt="" onError={() => setFailed(src)} />;
}
