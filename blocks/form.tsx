import { useRef, useState, type ReactNode } from 'react';
import { Status } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CopyButton } from '@/components/ui/copy';
import { FormField } from '@/components/ui/field';
import { FileDrop } from '@/components/ui/file-drop';
import { Icon } from '@/components/ui/icon';
import { Otp } from '@/components/ui/otp';
import { Segmented } from '@/components/ui/segmented';
import { SettingRow } from '@/components/ui/setting-row';
import { Spinner } from '@/components/ui/spinner';
import { Toggle } from '@/components/ui/toggle';

export interface FormBlockProps {
  server?: boolean;
  user?: boolean;
  names?: boolean;
  email?: boolean;
  password?: boolean;
  /** Six digits from an authenticator app. */
  code?: boolean;
  remember?: boolean;
  /** A service to connect, with a test that answers. */
  service?: boolean;
  /** People to invite, each with a role. */
  people?: boolean;
  /** A file to import. */
  file?: boolean;
  /** What to be told of. */
  notify?: boolean;
  /** A key, shown once, to copy. */
  apiKey?: boolean;
}

/** A form of the parts asked for, and the button they call for. */
export function FormBlock({ server = true, user = true, password = true, remember = true, ...rest }: FormBlockProps) {
  const { names, email, code, service, people, file, notify, apiKey } = rest;
  const [title, action] = wordsFor(rest);
  return (
    <Card title={title}>
      <form className="blk-stack" onSubmit={(e) => e.preventDefault()}>
        {server && <FormField id="blk-server" label="Server address" placeholder="http://192.168.1.10:8096" help="Where Jellyfin answers on this network." />}
        {user && <FormField id="blk-user" label="User name" autoComplete="off" placeholder="alice" />}
        {names && (
          <div className="blk-two">
            <FormField id="blk-first" label="First name" placeholder="Alice" />
            <FormField id="blk-last" label="Last name" placeholder="Liddell" />
          </div>
        )}
        {email && <FormField id="blk-mail" label="E-mail" type="email" placeholder="alice@example.org" />}
        {password && <SecretField id="blk-pass" label="Password" what="password" defaultValue="correct horse" help="At least twelve characters." />}
        {code && <TwoStepCode />}
        {remember && (
          <label className="fui-field__check"><input type="checkbox" defaultChecked />Keep me signed in on this device</label>
        )}
        {service && <ServiceFields />}
        {people && <Invites />}
        {file && <FileToImport />}
        {notify && <NotifySwitches />}
        {apiKey && <NewKey />}
        <Button variant="primary" block type="submit">{action}</Button>
      </form>
    </Card>
  );
}

/** The form's title and its button follow what it asks for. */
function wordsFor(asks: FormBlockProps): [title: string, action: string] {
  if (asks.code) return ['Two-step sign-in', 'Verify'];
  if (asks.names) return ['Create an account', 'Create the account'];
  if (asks.service) return ['Connect a service', 'Connect'];
  if (asks.people) return ['Invite people', 'Send the invites'];
  if (asks.file) return ['Import a backup', 'Import'];
  if (asks.apiKey) return ['API key', 'Done'];
  if (asks.notify) return ['Notifications', 'Save'];
  return ['Sign in', 'Sign in'];
}

interface SecretFieldProps {
  id: string;
  label: string;
  /** What it is, in the middle of a sentence: "Show the password". */
  what: string;
  defaultValue: string;
  help: string;
}

/** A field whose secret shows and hides. */
function SecretField({ id, label, what, defaultValue, help }: SecretFieldProps) {
  const [shown, setShown] = useState(false);
  return (
    <div className="fui-field">
      <label className="fui-field__label" htmlFor={id}>{label}</label>
      <div className="blk-inline">
        <input className="fui-field__input mono" id={id} type={shown ? 'text' : 'password'} defaultValue={defaultValue} autoComplete="off" />
        <Button variant="icon" aria-label={`${shown ? 'Hide' : 'Show'} the ${what}`} onClick={() => setShown(!shown)}>
          <Icon name={shown ? 'lock' : 'unlock'} size={15} />
        </Button>
      </div>
      <p className="fui-field__help">{help}</p>
    </div>
  );
}

function TwoStepCode() {
  return (
    <div className="blk-stack blk-stack--tight blk-center">
      <p>The six digits your authenticator app shows for FinStats.</p>
      <Otp label="Code" length={6} grouped />
    </div>
  );
}

const SERVICES = [{ value: 'sonarr', label: 'Sonarr' }, { value: 'radarr', label: 'Radarr' }, { value: 'seerr', label: 'Seerr' }];

/** A service: which one, its address, its key to show or hide, and a test that answers. */
function ServiceFields() {
  const [address, setAddress] = useState('');
  const [answer, setAnswer] = useState<ReactNode>(null);

  function test() {
    setAnswer(<span className="blk-row"><Spinner size={14} /><span className="muted">Asking…</span></span>);
    // Your own request goes here.
    setTimeout(() => {
      setAnswer(
        address.startsWith('http')
          ? <Status tone="good">Answered in 42 ms · version 4.0</Status>
          : <Status tone="critical">That is not an address: it needs http:// or https://</Status>,
      );
    }, 500);
  }

  return (
    <div className="blk-stack">
      <Segmented label="Service" size="sm" options={SERVICES} defaultValue="sonarr" />
      <FormField id="blk-svc-url" label="Address" placeholder="http://192.168.1.10:8989" value={address} onChange={(e) => setAddress(e.currentTarget.value)} />
      <SecretField id="blk-svc-key" label="API key" what="key" defaultValue="invented-key-123" help="Settings → General in Sonarr." />
      <div className="blk-row blk-row--between">
        <div aria-live="polite">{answer}</div>
        <Button onClick={test}><Icon name="refresh" size={14} />Test</Button>
      </div>
    </div>
  );
}

interface Invite { id: number; email: string; role: 'Viewer' | 'Manager' }

/** Addresses with a role each, another row when asked, and how many there are. */
function Invites() {
  const nextId = useRef(2);
  const [invites, setInvites] = useState<Invite[]>([
    { id: 0, email: 'carol@example.org', role: 'Viewer' },
    { id: 1, email: 'dave@example.org', role: 'Manager' },
  ]);
  const change = (id: number, to: Partial<Invite>) => setInvites(invites.map((invite) => (invite.id === id ? { ...invite, ...to } : invite)));
  const add = () => setInvites([...invites, { id: nextId.current++, email: '', role: 'Viewer' }]);
  const remove = (id: number) => invites.length > 1 && setInvites(invites.filter((invite) => invite.id !== id));

  return (
    <div className="blk-stack">
      <div className="blk-stack blk-stack--tight">
        {invites.map(({ id, email, role }) => (
          <div key={id} className="blk-invite">
            <input
              className="fui-field__input"
              type="email"
              placeholder="name@example.org"
              aria-label="E-mail"
              autoFocus={id > 1}
              value={email}
              onChange={(e) => change(id, { email: e.currentTarget.value })}
            />
            <select className="fui-field__input" aria-label="Role" value={role} onChange={(e) => change(id, { role: e.currentTarget.value as Invite['role'] })}>
              <option value="Viewer">Viewer</option>
              <option value="Manager">Manager</option>
            </select>
            <Button variant="icon" aria-label="Remove this row" onClick={() => remove(id)}><Icon name="x" size={14} /></Button>
          </div>
        ))}
      </div>
      <div className="blk-row blk-row--between">
        <p className="muted" aria-live="polite">{invites.length} {invites.length === 1 ? 'person' : 'people'} invited</p>
        <Button variant="ghost" size="sm" onClick={add}><Icon name="plus" size={14} />Another</Button>
      </div>
    </div>
  );
}

/** A place to drop a backup or choose one: what was chosen is named, with its size. */
function FileToImport() {
  const [file, setFile] = useState<File | null>(null);
  return (
    <FileDrop
      label="Drop a backup here"
      help="Jellystat, Streamystats or Tautulli · up to 2 GB"
      accept=".json,.jsonl,.db,.zip"
      onFiles={([first]) => first && setFile(first)}
      files={file ? [{ name: file.name, size: file.size, progress: 1, onRemove: () => setFile(null) }] : []}
    />
  );
}

const NOTICES = [
  { id: 'blk-n-start', label: 'A play starts', help: 'Who, what and on which device.', on: true },
  { id: 'blk-n-avail', label: 'A request can be watched', help: 'Once it is in the library.', on: true },
  { id: 'blk-n-fail', label: 'Failed sign-ins', help: 'Three in a row from one address.', on: false },
];

function NotifySwitches() {
  return (
    <div className="fui-setting-row__rows">
      {NOTICES.map(({ id, label, help, on }) => (
        <SettingRow key={id} id={id} label={label} help={help}>
          <Toggle defaultChecked={on} aria-labelledby={`${id}-label`} aria-describedby={`${id}-help`} />
        </SettingRow>
      ))}
    </div>
  );
}

const KEY = 'fs_3f9a1c07d24e8b6a';

function NewKey() {
  return (
    <div className="blk-stack blk-stack--tight">
      <div className="blk-key-row blk-key-row--boxed">
        <code className="mono trunc">{KEY}…</code>
        <CopyButton text={KEY} label="Copy the key" />
      </div>
      <p className="muted">Shown once. Anything that holds it reads FinStats as you.</p>
    </div>
  );
}
