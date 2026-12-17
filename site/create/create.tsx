import { useEffect, useMemo, useState } from 'react';
import { IconMotion } from '@/components/ui/animated-icon';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CodeLine } from '@/components/ui/code-block';
import { Icon } from '@/components/ui/icon';
import { PageHeader } from '@/components/ui/page-header';
import { Picker } from '@/components/ui/picker';
import { Segmented } from '@/components/ui/segmented';
import { Swatch } from '@/components/ui/swatch';
import { Toaster } from '@/components/ui/toast';
import { Toggle } from '@/components/ui/toggle';
import { Tooltip } from '@/components/ui/tooltip';
import { cn } from '@/lib/cn';
import { coloursOf, decode, encode, overlay, styleChoice, styleOf, type Axis, type Choice } from '@/create/preset';
import blocksCss from '@/blocks/blocks.css?source';
import { located, PRESETS } from '../presets';
import { PreviewFrame } from '../preview-frame';
import { SiteBar } from '../site-bar';
import { useTheme, type Scheme } from '../theme';
import { FontFaces } from './font-faces';
import { InstallDialog } from './install-dialog';
import { useLinkedScroll } from './linked-scroll';
import { OptionMark } from './marks';
import { OpenDialog } from './open-dialog';
import { PreviewPage } from './preview';
import previewCss from './preview.css?source';

const { axes, styles } = PRESETS;
const DEFAULTS: Choice = axes.map(() => 0);

const VIEWS = [{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }, { value: 'both', label: 'Both' }] as const;
type View = (typeof VIEWS)[number]['value'];

interface Group { name: string; members: { axis: Axis; at: number }[] }

/** The axes in their order, under the headings they are grouped by, each with its place in a choice. An axis added since
 *  (they are only ever appended) opens its heading again further down. */
const GROUPS = axes.reduce<Group[]>((groups, axis, at) => {
  if (groups.at(-1)?.name !== axis.group) groups.push({ name: axis.group, members: [] });
  groups.at(-1)!.members.push({ axis, at });
  return groups;
}, []);

const STYLES = styles.map((style) => {
  const choice = styleChoice(PRESETS, style);
  return { choice, option: { key: style.key, label: style.label, blurb: style.blurb, mark: <Swatch shape="bars" colours={coloursOf(PRESETS, choice)} /> } };
});

/** The preset being made, and its code, kept in the address. */
function usePreset() {
  const [choice, setChoice] = useState(() => decode(PRESETS, new URLSearchParams(location.search).get('preset')) ?? DEFAULTS);
  const code = encode(choice);
  useEffect(() => history.replaceState(null, '', `?preset=${code}`), [code]);
  return { choice, code, setChoice };
}

export function Create() {
  const theme = useTheme();
  const { choice, code, setChoice } = usePreset();
  /** What the preview wears while an option is only looked at. */
  const [looked, setLooked] = useState<Choice | null>(null);
  const [locks, setLocks] = useState<ReadonlySet<number>>(new Set());
  const [view, setView] = useState<View>('light');
  const [linked, setLinked] = useState(true);
  const [dialog, setDialog] = useState<'install' | 'open' | null>(null);

  function keep(next: Choice) {
    setLooked(null);
    setChoice(next);
  }
  /** `next`, but where an axis is locked what it is now. */
  const unlocked = (next: Choice) => next.map((option, at) => (locks.has(at) ? choice[at]! : option));
  const withOption = (at: number, option: number) => choice.map((now, i) => (i === at ? option : now));
  const shuffle = () => keep(unlocked(axes.map((axis) => Math.floor(Math.random() * axis.options.length))));

  function toggleLock(at: number) {
    const next = new Set(locks);
    if (!next.delete(at)) next.add(at);
    setLocks(next);
  }

  const style = styleOf(PRESETS, choice);

  return (
    <>
      <FontFaces />
      <SiteBar current="create" theme={theme.choice} onTheme={theme.choose} />
      <main className="create-main">
        <PageHeader
          className="create-top"
          title="FinUI create"
          sub="Choose how FinUI looks, watch it change, then take it home with one command."
          right={
            <div className="create-tools">
              <Segmented label="Preview in" size="sm" options={[...VIEWS]} value={view} onChange={setView} />
              <div className="create-link" hidden={view !== 'both'}>
                <span id="create-link-label">Link scrolling</span>
                <Toggle checked={linked} aria-labelledby="create-link-label" onChange={setLinked} />
              </div>
            </div>
          }
        />
        <div className="create">
          <Card flush className="create-stage">
            <Stage view={view} linked={linked} choice={looked ?? choice} />
          </Card>
          <aside className="create-panel" aria-label="Customize">
            <Card title="Preset" className="create-preset">
              <CodeLine text={code} label="Copy the code" className="create-code" />
              <div className="create-actions">
                <Button onClick={shuffle}><Icon name="shuffle" size={14} />Shuffle</Button>
                <Button onClick={() => setDialog('open')}>Open preset</Button>
                <Button variant="ghost" onClick={() => keep(DEFAULTS)}>Reset</Button>
              </div>
              <Button variant="primary" block onClick={() => setDialog('install')}><Icon name="download" size={14} />Take it home</Button>
            </Card>
            <Card title="Start from" className="create-group">
              {/* Whole looks: choosing one sets every axis that is not locked; changing anything after makes it Custom. */}
              <Picker
                label="Style"
                data-axis="style"
                options={STYLES.map((s) => s.option)}
                value={style ? styles.indexOf(style) : -1}
                onChange={(i) => keep(unlocked(STYLES[i]!.choice))}
                onPreview={(i) => setLooked(i < 0 ? null : unlocked(STYLES[i]!.choice))}
              />
            </Card>
            {GROUPS.map(({ name, members }) => (
              <Card key={members[0]!.at} title={name} className="create-group">
                {members.map(({ axis, at }) => (
                  <Picker
                    key={axis.key}
                    label={axis.label}
                    data-axis={axis.key}
                    options={optionsOf(axis)}
                    value={choice[at]!}
                    onChange={(option) => keep(withOption(at, option))}
                    onPreview={(option) => setLooked(withOption(at, option))}
                    lock={{
                      label: `Lock ${axis.label.toLowerCase()}`,
                      title: 'Locked: Shuffle leaves it alone',
                      on: locks.has(at),
                      onToggle: () => toggleLock(at),
                    }}
                  />
                ))}
              </Card>
            ))}
          </aside>
        </div>
      </main>
      <InstallDialog open={dialog === 'install'} onClose={() => setDialog(null)} choice={choice} />
      <IconMotion />
      <Tooltip />
      <Toaster />
      <OpenDialog open={dialog === 'open'} onClose={() => setDialog(null)} onPreset={keep} />
    </>
  );
}

const optionsOf = (axis: Axis) =>
  axis.options.map((option) => ({ key: option.key, label: option.label, mark: <OptionMark axis={axis} option={option} /> }));

/** The preview, by day, by night or both side by side, in the look chosen. */
function Stage({ view, linked, choice }: { view: View; linked: boolean; choice: Choice }) {
  const look = useMemo(() => located(overlay(PRESETS, choice)), [choice]);
  const page = useMemo(() => <PreviewPage />, []);
  const follow = useLinkedScroll(linked);
  const schemes: Scheme[] = view === 'both' ? ['light', 'dark'] : [view];

  return (
    <div className={cn('create-frames', view === 'both' && 'is-both')}>
      {schemes.map((scheme) => (
        <PreviewFrame
          key={`${view} ${scheme}`}
          title={`Preview, ${scheme}`}
          className="create-frame"
          scheme={scheme}
          look={look}
          layout={`${blocksCss}\n${previewCss}`}
          onWindow={follow}
        >
          {page}
        </PreviewFrame>
      ))}
    </div>
  );
}
