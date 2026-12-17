import { useRef, useState, type FormEvent, type Ref } from 'react';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/field';
import { Modal } from '@/components/ui/modal';
import { decode, type Choice } from '@/create/preset';
import { PRESETS } from '../presets';

// What somebody may paste: the install line, an older command, a stylesheet's name, or the code itself.
const HOLDS_A_CODE = [/sh -s --\s+([0-9a-z]+)/, /--preset\s+([0-9a-z]+)/, /finui-([0-9a-z]+)(?:\.tokens)?\.css/, /^\s*([0-9a-z]+)\s*$/];
const codeIn = (text: string) => HOLDS_A_CODE.map((pattern) => pattern.exec(text)?.[1]).find(Boolean);

interface OpenDialogProps {
  open: boolean;
  onClose: () => void;
  onPreset: (choice: Choice) => void;
}

/** Opens a preset from its code, or from anything that holds one. */
export function OpenDialog({ open, onClose, onPreset }: OpenDialogProps) {
  const field = useRef<HTMLInputElement>(null);
  return (
    <Modal open={open} onClose={onClose} title="Open a preset" initialFocus={field}>
      <CodeForm field={field} onPreset={(choice) => { onClose(); onPreset(choice); }} />
    </Modal>
  );
}

function CodeForm({ field, onPreset }: { field: Ref<HTMLInputElement>; onPreset: (choice: Choice) => void }) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  function submit(event: FormEvent) {
    event.preventDefault();
    const choice = decode(PRESETS, codeIn(text));
    if (choice) onPreset(choice);
    else setError('That names no preset. A code is one letter or digit per choice, such as 0101.');
  }

  return (
    <form className="create-open" noValidate onSubmit={submit}>
      <FormField
        id="create-open"
        ref={field}
        className="mono"
        label="Preset"
        placeholder="A code, or the install line with one in it"
        value={text}
        onChange={(e) => setText(e.currentTarget.value)}
        error={error}
      />
      <div className="create-open__actions"><Button variant="primary" type="submit">Open</Button></div>
    </form>
  );
}
