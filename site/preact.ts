// The site draws FinUI with Preact under React's name. Two attributes come out otherwise there than on React, and are put
// right here, before anything is drawn: each page's main.tsx imports this first. It is the only file that knows of Preact.
// (No guard against `javascript:` addresses, which React refuses and Preact does not: every address here is the site's own.)

import { options } from 'preact';

const before = options.vnode;
options.vnode = (vnode) => {
  if (typeof vnode.type === 'string') {
    const props = vnode.props as Record<string, unknown>;
    // In SVG names are case-sensitive, and `tabIndex` is none: the keyboard would pass the element by.
    if ('tabIndex' in props) {
      props.tabindex = props.tabIndex;
      delete props.tabIndex;
    }
    // Off has to be said: without the attribute a browser checks the spelling.
    if (props.spellCheck === false) props.spellCheck = 'false';
  }
  before?.(vnode);
};
