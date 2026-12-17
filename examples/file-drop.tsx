import { useState } from 'react';
import { FileDrop, type DroppedFile, type RefusedFile } from '@/components/ui/file-drop';

export function PosterUpload() {
  const [files, setFiles] = useState<DroppedFile[]>([]);

  function add(taken: File[], refused: RefusedFile[]) {
    const posters = taken.map(({ name, size }) => ({ name, size, progress: 1 }));
    const problems = refused.map(({ file, reason }) => ({ name: file.name, error: reason }));
    setFiles([...files, ...posters, ...problems]);
  }

  return (
    <FileDrop
      label="Drop posters here"
      help="Pictures up to 5 MB each."
      accept="image/*"
      multiple
      maxSize={5 * 1024 ** 2}
      onFiles={add}
      files={files.map((file) => ({ ...file, onRemove: () => setFiles(files.filter((other) => other !== file)) }))}
    />
  );
}
