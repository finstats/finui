import { FileDrop, type DroppedFile } from '@/components/ui/file-drop';
import type { Meta } from './meta';

const MB = 1024 ** 2;
const GB = 1024 ** 3;
const ON_THEIR_WAY: DroppedFile[] = [
  { name: 'jellystat-backup-2026-09.jsonl.gz', size: 412 * MB, progress: 0.64, onRemove: () => {} },
  { name: 'jellystat-backup-2026-08.jsonl', size: 96 * MB, progress: 1, onRemove: () => {} },
];
const REFUSED: DroppedFile = { name: 'holiday.mkv', size: 4.1 * GB, error: 'Not a kind it takes (.jsonl,.jsonl.gz)', onRemove: () => {} };

export const meta: Meta = {
  name: 'file-drop',
  purpose: 'Takes files dropped on it or chosen by pressing it, says what it cannot take and why, and shows each file as it goes.',
  use: 'An import (a tracker’s backup), a restore, a poster. accept and maxSize decide what it takes; onFiles hands over the files it took and those it refused with a reason; files lists them with their progress.',
  avoid: 'A form field that only ever takes one small file nobody drags (a plain file input in a field is enough).',
  variants: ['one file', 'several', 'with files on their way', 'a file refused'],
  states: ['a file dragged over it', 'uploading (a bar)', 'done', 'refused'],
  a11y: 'A real file input inside the <label>: the keyboard reaches it and Space opens the chooser. Each file says its state in words; a bar is role="progressbar"; remove buttons name their file.',
  props: {
    FileDrop: {
      label: 'What to drop: "Drop a backup here"',
      help: 'What it takes, in words',
      accept: 'What it takes, as <input type="file"> reads it: ".jsonl,.jsonl.gz", "image/*"',
      multiple: 'Takes several',
      maxSize: 'The largest file, in bytes',
      onFiles: '(taken, refused: [{ file, reason }]) => …',
      files: 'The files listed under it: [{ name, size, progress (0 to 1), error, onRemove }]',
    },
    'fileSize(bytes)': { '→ string': 'In file-drop.plan: 1536 → "1.5 KB"' },
  },
  playground: {
    controls: [
      { key: 'multiple', label: 'Several files' },
      { key: 'files', label: 'Files on their way', on: true },
      { key: 'refused', label: 'One refused' },
    ],
    render: ({ multiple, files, refused }) => (
      <div className="fui-file-drop__demo">
        <FileDrop
          label={multiple ? 'Drop backups here' : 'Drop a backup here'}
          help="A Jellystat .jsonl, or a .jsonl.gz, up to 2 GB."
          accept=".jsonl,.jsonl.gz"
          multiple={multiple}
          maxSize={2 * GB}
          files={[...(files ? ON_THEIR_WAY : []), ...(refused ? [REFUSED] : [])]}
        />
      </div>
    ),
  },
};
