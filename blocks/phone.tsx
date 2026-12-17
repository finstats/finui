import { useRef, useState, type MouseEvent } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { JumpBar } from '@/components/ui/jump-bar';
import { MobileNav, type MobileNavPage } from '@/components/ui/mobile-nav';
import { STYLES, type MobileNavStyle } from '@/components/ui/mobile-nav.plan';

export interface PhoneBlockProps {
  /** The style of the app's menu. */
  menu?: MobileNavStyle;
  /** A bar to jump between the parts of the page with. */
  bar?: boolean;
  /** What is open as it is first shown. */
  open?: 'nothing' | 'menu' | 'list';
}

const PAGES: MobileNavPage[] = [
  { key: 'home', href: '#', icon: 'home', label: 'Dashboard', primary: true },
  { key: 'activity', href: '#', icon: 'activity', label: 'Activity', primary: true },
  { key: 'library', href: '#', icon: 'library', label: 'Libraries', primary: true },
  { key: 'user', href: '#', icon: 'user', label: 'My profile', primary: true },
  { key: 'recap', href: '#', icon: 'recap', label: 'Recap' },
  { key: 'together', href: '#', icon: 'together', label: 'Together' },
  { key: 'settings', href: '#', icon: 'settings', label: 'Settings' },
  { key: 'tag', href: '#', icon: 'tag', label: 'Patch notes' },
];

interface Note { version: string; date: string; line: string; mark?: string }
const RELEASES: { title: string; notes: Note[] }[] = [
  {
    title: 'Quieter evenings',
    notes: [
      { version: '3.2.0', date: '2 May 2031', line: 'Reminders wait until the film is over.', mark: 'Running now' },
      { version: '3.1.1', date: '11 April 2031', line: 'A long title no longer pushes its year away.' },
      { version: '3.1.0', date: '28 March 2031', line: 'Pick up a series where everybody left it.' },
    ],
  },
  {
    title: 'A place for everything',
    notes: [
      { version: '3.0.0', date: '1 February 2031', line: 'Shelves of your own, in the order you like.' },
      { version: '2.9.0', date: '9 December 2030', line: 'Search finds people as well as titles.' },
    ],
  },
];

/** A phone: an app's menu over its release notes, and a bar to jump between them with. */
export function PhoneBlock({ menu = 'tabs', bar = true, open = 'nothing' }: PhoneBlockProps) {
  // The menu's button and the list of versions go inside the screen, once it is there.
  const [screen, setScreen] = useState<HTMLElement | null>(null);
  const [corner, setCorner] = useState<HTMLElement | null>(null);
  const page = useRef<HTMLDivElement>(null);
  const notes = useRef<Record<string, HTMLElement | null>>({});

  function jumpTo(version: string) {
    const top = (key: string) => notes.current[key]!.getBoundingClientRect().top;
    page.current!.scrollTop = top(version) - top(RELEASES[0]!.notes[0]!.version);
  }

  // The pages of its menu are nowhere to go.
  function stay(event: MouseEvent) {
    if ((event.target as Element).closest('a')) event.preventDefault();
  }

  const room = STYLES.find((style) => style.key === menu)!.space + 16;
  return (
    <div className="blk-phone">
      <div className="blk-phone__screen" ref={setScreen} onClick={stay}>
        <div className="blk-phone__top">
          <span className="blk-phone__corner" ref={setCorner} />
          <strong>Patch notes</strong>
        </div>
        <div className="blk-phone__page" ref={page} style={{ paddingBottom: room }}>
          {bar && (
            <div className="blk-phone__bar">
              <JumpBar
                label="Versions"
                defaultValue={RELEASES[0]!.notes[0]!.version}
                onChange={jumpTo}
                into={screen}
                defaultOpen={open === 'list'}
                groups={RELEASES.map(({ title, notes }) => ({
                  title,
                  items: notes.map(({ version, date, mark }) => ({ key: version, label: `v${version}`, note: date, mark })),
                }))}
              />
            </div>
          )}
          <div className="blk-phone__notes">
            {RELEASES.flatMap((release) => release.notes).map(({ version, date, line }) => (
              <article key={version} className="blk-phone__note" ref={(element) => { notes.current[version] = element; }}>
                <h3 className="blk-phone__version"><span className="mono">v{version}</span><span className="muted">{date}</span></h3>
                <p>{line}</p>
                <p className="muted">The rest is in the notes on the server.</p>
              </article>
            ))}
          </div>
        </div>
        <MobileNav
          contained
          style={menu}
          pages={PAGES}
          current="tag"
          triggerIn={corner}
          defaultOpen={open === 'menu'}
          foot={<><Avatar name="alice" size={28} /><strong>alice</strong></>}
        />
      </div>
    </div>
  );
}
