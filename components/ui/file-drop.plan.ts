// FinUI: file-drop, the rules that are not drawing: which files a drop takes (an `accept` as <input type=file> reads
// one: extensions, types, families of types) and a size said as people read it. Pure; tested in FinUI's repository.

import { locale } from '../../lib/i18n';

/** Does `file` match `accept` (".mkv,.mp4", "image/*", "" for anything)? */
export function accepts(file: { name: string; type: string }, accept: string): boolean {
  const rules = accept.split(',').map((rule) => rule.trim().toLowerCase()).filter(Boolean);
  if (!rules.length) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return rules.some((rule) => {
    if (rule.startsWith('.')) return name.endsWith(rule);
    if (rule.endsWith('/*')) return type.startsWith(rule.slice(0, -1));
    return type === rule;
  });
}

const UNITS = ['B', 'KB', 'MB', 'GB', 'TB'];

/** 1536 → "1.5 KB", 4.1 GiB → "4.1 GB": one decimal under ten, none above. */
export function fileSize(bytes: number | null | undefined): string {
  let size = Math.max(0, Number(bytes) || 0);
  let unit = 0;
  while (size >= 1024 && unit < UNITS.length - 1) {
    size /= 1024;
    unit += 1;
  }
  const maximumFractionDigits = unit && size < 10 ? 1 : 0;
  return `${new Intl.NumberFormat(locale(), { useGrouping: false, maximumFractionDigits }).format(size)} ${UNITS[unit]}`;
}
