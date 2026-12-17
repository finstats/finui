import { useId, useState, type DragEvent } from 'react';
import { cn } from '../../lib/cn';
import { say } from '../../lib/i18n';
import { accepts, fileSize } from './file-drop.plan';
import { Icon, type IconProps } from './icon';

/** A file the drop lists. */
export interface DroppedFile {
  name: string;
  size?: number;
  /** How far along it is, 0 to 1; left out for a file that is only listed. */
  progress?: number | null;
  /** Why it was refused, or what went wrong. */
  error?: string | null;
  onRemove?: () => void;
}

export interface RefusedFile {
  file: File;
  reason: string;
}

export interface FileDropProps {
  label?: string;
  help?: string;
  /** What it takes, as <input type="file"> reads it: ".jsonl,.jsonl.gz", "image/*". */
  accept?: string;
  multiple?: boolean;
  /** In bytes. */
  maxSize?: number;
  /** The files it took, and those it refused, each with the reason. */
  onFiles?: (taken: File[], refused: RefusedFile[]) => void;
  /** The files under it, as they go. */
  files?: DroppedFile[];
}

/** A place to drop files, or press to choose them. What it cannot take is refused with the reason. */
export function FileDrop({
  label = say('file_drop.label', 'Drop a file here'), help, accept = '', multiple = false, maxSize = Infinity, onFiles, files = [],
}: FileDropProps) {
  const id = `fui-file-drop-${useId()}`;
  const [over, setOver] = useState(false);

  /** Why a file cannot be taken; null when it can. */
  function refusal(file: File): string | null {
    if (!accepts(file, accept)) return say('file_drop.wrong_kind', `Not a kind it takes (${accept})`, { accept });
    if (file.size > maxSize) return say('file_drop.too_large', `Larger than ${fileSize(maxSize)}`, { size: fileSize(maxSize) });
    return null;
  }

  function take(list: FileList | null) {
    const taken: File[] = [];
    const refused: RefusedFile[] = [];
    for (const file of [...(list ?? [])].slice(0, multiple ? undefined : 1)) {
      const reason = refusal(file);
      if (reason) refused.push({ file, reason });
      else taken.push(file);
    }
    onFiles?.(taken, refused);
  }

  const hover = (event: DragEvent) => {
    event.preventDefault();
    setOver(true);
  };

  return (
    <div className="fui-file-drop">
      <label
        className={cn('fui-file-drop__zone', over && 'is-over')}
        onDragEnter={hover}
        onDragOver={hover}
        onDragLeave={() => setOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setOver(false);
          take(event.dataTransfer.files);
        }}
      >
        <input
          className="fui-file-drop__input"
          type="file"
          id={id}
          accept={accept || undefined}
          multiple={multiple}
          aria-describedby={help ? `${id}-help` : undefined}
          onChange={(event) => {
            take(event.target.files);
            event.target.value = ''; // so the same file can be chosen again
          }}
        />
        <Icon name="upload" size={22} />
        <span className="fui-file-drop__label">{label}</span>
        <span className="fui-file-drop__or">
          {multiple ? say('file_drop.choose_files', 'or press to choose files') : say('file_drop.choose_one', 'or press to choose one')}
        </span>
        {help && <span className="fui-file-drop__help" id={`${id}-help`}>{help}</span>}
      </label>
      <ul className="fui-file-drop__list">
        {files.map((file, i) => <FileRow key={`${file.name}-${i}`} {...file} />)}
      </ul>
    </div>
  );
}

function FileRow({ name, size, progress, error, onRemove }: DroppedFile) {
  const onItsWay = !error && progress != null && progress < 1;
  const percent = Math.round((progress ?? 0) * 100);

  let icon: IconProps['name'] = progress === 1 ? 'check' : 'database';
  let state = fileSize(size);
  if (error) {
    icon = 'alert';
    state = error;
  } else if (onItsWay) state = say('file_drop.progress', `${percent}% of ${state}`, { pct: percent, size: state });

  return (
    <li className={cn('fui-file-drop__file', error && 'is-error')}>
      <Icon name={icon} size={15} />
      <span className="fui-file-drop__name trunc">{name}</span>
      <span className="fui-file-drop__size">{state}</span>
      {onItsWay && (
        <span
          className="fui-file-drop__bar"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-label={say('file_drop.uploading', `${name} uploading`, { name })}
        >
          <span style={{ width: `${progress * 100}%` }} />
        </span>
      )}
      {onRemove && (
        <button
          type="button"
          className="fui-file-drop__remove"
          aria-label={say('file_drop.remove', `Remove ${name}`, { name })}
          onClick={onRemove}
        >
          <Icon name="x" size={13} />
        </button>
      )}
    </li>
  );
}
