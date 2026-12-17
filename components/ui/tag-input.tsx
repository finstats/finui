import { useRef, useState, type ClipboardEvent, type KeyboardEvent, type PointerEvent } from 'react';
import { flushSync } from 'react-dom';
import { say } from '../../lib/i18n';
import { useControlled } from '../../lib/use-controlled';
import { RemovableChip } from './chip';
import { addTags } from './tag-input.plan';

export interface TagInputProps {
  label: string;
  value?: string[];
  /** The tags to begin with, for an input that holds its own state. */
  defaultValue?: string[];
  onChange?: (tags: string[]) => void;
  placeholder?: string;
  /** Stops it at that many, and says how many there are. */
  max?: number;
}

/** A short list of words in one field: Enter or a comma makes a tag, a pasted list several, and Backspace takes the last back. */
export function TagInput({
  label, value, defaultValue = [], onChange, placeholder = say('tag_input.add', 'Add…'), max,
}: TagInputProps) {
  const field = useRef<HTMLInputElement>(null);
  const [tags, setTags] = useControlled(value, defaultValue, onChange);
  const [draft, setDraft] = useState('');

  const add = (text: string) => {
    const next = addTags(tags, text, { max });
    if (next.length > tags.length) setTags(next);
  };

  function take() {
    if (!draft.trim()) return;
    add(draft);
    setDraft('');
  }

  function remove(tag: string) {
    // Drawn at once: a full input has no field to give the focus to until a tag is gone.
    flushSync(() => setTags(tags.filter((other) => other !== tag)));
    field.current?.focus();
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      take();
    } else if (event.key === 'Backspace' && !draft && tags.length) setTags(tags.slice(0, -1));
  }

  function onPaste(event: ClipboardEvent) {
    const text = event.clipboardData.getData('text');
    if (!/[,\n]/.test(text)) return;
    event.preventDefault();
    add(text);
  }

  /** A press on the frame itself is a press in the field. */
  function onPointerDown(event: PointerEvent) {
    if (event.target !== event.currentTarget) return;
    event.preventDefault();
    field.current?.focus();
  }

  return (
    <div className="fui-tag-input" onPointerDown={onPointerDown}>
      <span className="fui-tag-input__tags">
        {tags.map((tag) => (
          <RemovableChip key={tag} removeLabel={say('tag_input.remove', `Remove ${tag}`, { tag })} onRemove={() => remove(tag)}>
            {tag}
          </RemovableChip>
        ))}
      </span>
      <input
        ref={field}
        className="fui-tag-input__field"
        type="text"
        placeholder={placeholder}
        aria-label={label}
        autoComplete="off"
        enterKeyHint="enter"
        hidden={max !== undefined && tags.length >= max}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={onKeyDown}
        onPaste={onPaste}
        onBlur={take}
      />
      {max !== undefined && <span className="fui-tag-input__count" aria-live="polite">{`${tags.length} / ${max}`}</span>}
    </div>
  );
}
