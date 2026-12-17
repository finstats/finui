import { Fragment, useId, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { useControlled } from '../../lib/use-controlled';
import { nextTab } from './tabs.plan';

export interface Tab {
  key: string;
  label: ReactNode;
  /** A number beside the name: how many it holds. */
  count?: number | string | null;
  disabled?: boolean;
  /** What it shows. A function is asked only while its tab is the one chosen. */
  panel: ReactNode | (() => ReactNode);
}

export interface TabsProps {
  /** Their name for a screen reader. */
  label: string;
  tabs: Tab[];
  /** The key of the tab chosen; without it the component keeps the choice itself, from `defaultValue` on. */
  value?: string;
  defaultValue?: string;
  onChange?: (key: string) => void;
  /** The tabs stretched across the whole width. */
  fill?: boolean;
  className?: string;
}

/** Several views of one thing, one at a time under a row of tabs. The arrows move between them, as in any row of tabs. */
export function Tabs({ label, tabs, value, defaultValue, onChange, fill, className }: TabsProps) {
  const id = `fui-tabs-${useId()}`;
  const [key, setKey] = useControlled<string, undefined>(value, defaultValue, onChange);

  const chosen = tabs.find((tab) => tab.key === key);
  const tab = chosen && !chosen.disabled ? chosen : tabs.find((other) => !other.disabled) ?? tabs[0];
  if (!tab) return null;
  const at = tabs.indexOf(tab);

  const choose = (next: Tab) => {
    if (next !== tab) setKey(next.key);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const to = nextTab(at, event.key, tabs.map((other) => !!other.disabled));
    if (to === null || to === at) return;
    event.preventDefault();
    choose(tabs[to]!);
    (event.currentTarget.children[to] as HTMLElement).focus();
  };

  return (
    <div className={cn('fui-tabs', className)}>
      <div className={cn('fui-tabs__list', fill && 'fui-tabs__list--fill')} role="tablist" aria-label={label} onKeyDown={onKeyDown}>
        {tabs.map((other, i) => (
          <button
            key={other.key}
            type="button"
            className="fui-tabs__tab"
            role="tab"
            id={`${id}-tab-${i}`}
            aria-controls={`${id}-panel`}
            aria-selected={other === tab}
            tabIndex={other === tab ? 0 : -1}
            disabled={other.disabled}
            data-key={other.key}
            onClick={() => choose(other)}
          >
            <span>{other.label}</span>
            {other.count != null && <span className="fui-tabs__count">{other.count}</span>}
          </button>
        ))}
      </div>
      <div className="fui-tabs__panel" role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${at}`} tabIndex={0}>
        <Fragment key={tab.key}>{typeof tab.panel === 'function' ? tab.panel() : tab.panel}</Fragment>
      </div>
    </div>
  );
}
