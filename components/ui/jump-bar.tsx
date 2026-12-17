import { useRef, useState, type ReactNode, type Ref } from 'react';
import { cn } from '../../lib/cn';
import { say } from '../../lib/i18n';
import type { IconName } from '../../lib/icons';
import { useControlled } from '../../lib/use-controlled';
import { Icon } from './icon';
import { Sheet, type SheetProps } from './sheet';

export interface JumpItem {
  key: string;
  label: string;
  /** Said beside it: a date, a length. */
  note?: ReactNode;
  /** A word that sets it apart in the list: "Running now". */
  mark?: ReactNode;
}

export interface JumpGroup {
  title?: ReactNode;
  items: JumpItem[];
}

export interface JumpBarProps extends Pick<SheetProps, 'into'> {
  /** What its parts are: "Versions". */
  label: string;
  /** The parts, in the page's order. */
  groups: JumpGroup[];
  /** The key of the part the page is at; without it the bar keeps it itself, from `defaultValue` on. */
  value?: string;
  defaultValue?: string;
  /** An arrow or a row was pressed: go there. */
  onChange?: (key: string) => void;
  /** The arrows' names: to the part before, and to the one after. */
  newer?: string;
  older?: string;
  /** Its list is open from the start. */
  defaultOpen?: boolean;
  /** On the bar. */
  className?: string;
}

/**
 * Where a long page is, in one bar: the part it is at between an arrow to the one before and one to the next, and,
 * pressed, every part in a sheet. Where the bar sits, what it sticks to and how the page gets there are the app's.
 */
export function JumpBar({
  label,
  groups,
  value,
  defaultValue,
  onChange,
  newer = say('jump_bar.previous', 'Previous'),
  older = say('jump_bar.next', 'Next'),
  defaultOpen = false,
  into,
  className,
}: JumpBarProps) {
  const [key, setKey] = useControlled<string, undefined>(value, defaultValue, onChange);
  const [open, setOpen] = useState(defaultOpen);
  const here = useRef<HTMLButtonElement>(null);

  const items = groups.flatMap((group) => group.items);
  const at = Math.max(0, items.findIndex((item) => item.key === key));
  const current = items[at];

  return (
    <>
      <div className={cn('fui-jump-bar', className)}>
        <Arrow name={newer} icon="chevronLeft" to={items[at - 1]} onGo={setKey} />
        <button
          type="button"
          className="fui-jump-bar__open"
          aria-haspopup="dialog"
          aria-label={`${label}: ${current?.label ?? ''}`}
          disabled={!current}
          onClick={() => setOpen(true)}
        >
          <span className="fui-jump-bar__label">{current?.label}</span>
          <span className="fui-jump-bar__note">{current?.note}</span>
          <Icon name="chevronDown" />
        </button>
        <Arrow name={older} icon="chevronRight" to={items[at + 1]} onGo={setKey} />
      </div>
      <Sheet title={label} open={open} onClose={() => setOpen(false)} start={here} into={into}>
        <div className="fui-jump-bar__list">
          {groups.map((group, i) => (
            <section key={i} className="fui-jump-bar__group">
              {group.title && <h3 className="fui-jump-bar__title">{group.title}</h3>}
              {group.items.map((item) => (
                <Row
                  key={item.key}
                  ref={item === current ? here : undefined}
                  item={item}
                  here={item === current}
                  onPick={() => {
                    setOpen(false);
                    setKey(item.key);
                  }}
                />
              ))}
            </section>
          ))}
        </div>
      </Sheet>
    </>
  );
}

function Arrow({ name, icon, to, onGo }: { name: string; icon: IconName; to?: JumpItem; onGo: (key: string) => void }) {
  return (
    <button type="button" className="fui-jump-bar__step" aria-label={name} disabled={!to} onClick={() => to && onGo(to.key)}>
      <Icon name={icon} size={18} />
    </button>
  );
}

function Row({ item, here, onPick, ref }: { item: JumpItem; here: boolean; onPick: () => void; ref?: Ref<HTMLButtonElement> }) {
  return (
    <button
      ref={ref}
      type="button"
      className={cn('fui-jump-bar__row', here && 'is-at')}
      aria-current={here ? 'true' : undefined}
      onClick={onPick}
    >
      <span className="fui-jump-bar__row-label">{item.label}</span>
      {item.mark && <span className="fui-jump-bar__row-mark">{item.mark}</span>}
      {item.note && <span className="fui-jump-bar__row-note">{item.note}</span>}
    </button>
  );
}
