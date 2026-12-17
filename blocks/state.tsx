import { useState, type ReactNode } from 'react';
import { Status } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty';
import { ErrorState } from '@/components/ui/error';
import { Fact, Facts } from '@/components/ui/facts';
import { Icon, type IconProps } from '@/components/ui/icon';
import { SkeletonRows } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';

export interface StateBlockProps {
  state?: 'loading' | 'empty' | 'error' | 'done' | 'question';
  /** A way on: "Try again", "See them". */
  action?: boolean;
  dismiss?: boolean;
  /** Said in a strip over what it is about. */
  banner?: boolean;
  /** Said in a dialog. */
  dialog?: boolean;
}

interface State {
  /** The card it is shown in: what it is the state of. */
  of: string;
  tone: 'info' | 'good' | 'warning' | 'critical';
  icon: IconProps['name'];
  title: string;
  text: string;
  /** What is drawn for it where there is room. */
  body: ReactNode;
  act?: string;
  /** A question's two answers, and what each one comes to. */
  answers?: { keep: Answer; go: Answer };
}
interface Answer { label: string; said: string }

const STATES: Record<NonNullable<StateBlockProps['state']>, State> = {
  loading: {
    of: 'Library',
    tone: 'info',
    icon: 'refresh',
    title: 'Reading the library',
    text: 'A big library takes a minute.',
    act: 'Cancel',
    body: (
      <div className="blk-stack">
        <SkeletonRows count={3} />
        <div className="blk-row"><Spinner size={16} /><span className="muted">Reading the library…</span></div>
      </div>
    ),
  },
  empty: {
    of: 'Recent plays',
    tone: 'info',
    icon: 'inbox',
    title: 'No plays in this range',
    text: 'Plays show up here a minute after they start.',
    act: 'Show all time',
    body: <EmptyState title="No plays in this range">Plays show up here a minute after they start.</EmptyState>,
  },
  error: {
    of: 'Recent plays',
    tone: 'critical',
    icon: 'alert',
    title: 'Couldn’t load this',
    text: 'Jellyfin did not answer within 10 seconds.',
    act: 'Try again',
    body: <ErrorState error={new Error('Jellyfin did not answer within 10 seconds.')} />,
  },
  done: {
    of: 'Import',
    tone: 'good',
    icon: 'check',
    title: 'Import finished',
    text: '3,162 plays from Jellystat, none of them twice.',
    act: 'See them',
    body: (
      <div className="blk-stack blk-center">
        <span className="blk-done" aria-hidden="true"><Icon name="check" size={26} /></span>
        <strong className="blk-big">Import finished</strong>
        <p className="muted">3,162 plays from Jellystat, none of them twice.</p>
        <Facts><Fact label="Plays">3,162</Fact><Fact label="People">6</Fact><Fact label="Took">14 s</Fact></Facts>
      </div>
    ),
  },
  question: {
    of: 'Notifications',
    tone: 'warning',
    icon: 'trash',
    title: 'Remove this destination?',
    text: 'Notifications stop going to ntfy.example. What was sent stays sent.',
    body: <p>Notifications stop going to ntfy.example. What was sent stays sent.</p>,
    answers: {
      keep: { label: 'Keep it', said: 'Kept: notifications go on as before.' },
      go: { label: 'Remove', said: 'Removed: nothing more goes to ntfy.example.' },
    },
  },
};

/** What a view says while it loads, when it is empty, when it failed, when it is done, or when it asks; said as it is, as
 *  a banner or in a dialog. */
export function StateBlock({ state = 'loading', action = true, dismiss, banner, dialog }: StateBlockProps) {
  const [dismissed, setDismissed] = useState(false);
  const { of, tone, icon, title, text, body, act, answers } = STATES[state];

  const close = dismiss && (
    <Button variant="icon" aria-label={`Dismiss: ${title}`} onClick={() => setDismissed(true)}><Icon name="x" size={14} /></Button>
  );
  const way = answers ? <Question {...answers} /> : action && act && <div className="blk-row blk-row--end"><Button size="sm">{act}</Button></div>;

  function said() {
    if (dismissed) return <p className="muted">Dismissed.</p>;
    if (dialog) {
      return (
        <div className="fui-modal blk-modal" role="group" aria-label={title}>
          <div className="fui-modal__head"><h3 className="fui-modal__title">{title}</h3>{close}</div>
          <div className="fui-modal__body blk-stack"><p>{text}</p>{way}</div>
        </div>
      );
    }
    if (banner) {
      return (
        <div className={`blk-callout blk-callout--${tone}`} role={tone === 'critical' ? 'alert' : 'status'}>
          <Icon name={icon} size={16} />
          <div className="blk-list__text"><strong>{title}</strong><span>{text}</span>{way}</div>
          {close}
        </div>
      );
    }
    return <div className="blk-stack">{close && <div className="blk-row blk-row--end">{close}</div>}{body}{way}</div>;
  }

  const drawn = <div aria-live="polite">{said()}</div>;
  return dialog ? drawn : <Card title={of}>{drawn}</Card>;
}

/** Two answers, and once one is given, what it came to and a way back. */
function Question({ keep, go }: { keep: Answer; go: Answer }) {
  const [given, setGiven] = useState<Answer | null>(null);
  return (
    <div className="blk-stack blk-stack--tight">
      {given && <Status tone="good" line>{given.said}</Status>}
      <div className="blk-row blk-row--end">
        {given
          ? <Button variant="ghost" onClick={() => setGiven(null)}>Undo</Button>
          : (
            <>
              <Button variant="ghost" onClick={() => setGiven(keep)}>{keep.label}</Button>
              <Button variant="danger" onClick={() => setGiven(go)}>{go.label}</Button>
            </>
          )}
      </div>
    </div>
  );
}
