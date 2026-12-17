// What tools/bundle.mjs adds to an import: a file as its text, and every component of the registry.

declare module '*?source' {
  const text: string;
  export default text;
}

declare module 'finui:components' {
  import type { ComponentType } from 'react';
  import type { Meta } from '@/gallery/meta';

  export interface ComponentEntry {
    name: string;
    category: 'primitive' | 'pattern' | 'chart';
    meta: Meta;
    /** The component its example exports (examples/<name>.tsx), and that file's text. */
    Example: ComponentType;
    source: string;
  }
  /** In the registry's order. */
  export const COMPONENTS: ComponentEntry[];
}
