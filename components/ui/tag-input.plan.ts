// FinUI: tag-input, the rules that are not drawing: what typed or pasted words become: split at commas and new lines,
// trimmed, each tag once whatever its case, and no more than allowed. Pure; tested in FinUI's repository.

/** The tags after `text` is added to `list`. */
export function addTags(list: string[], text: string, { max = Infinity }: { max?: number } = {}): string[] {
  const tags = [...list];
  for (const part of text.split(/[,\n]/)) {
    const tag = part.trim();
    if (!tag || tags.length >= max || tags.some((other) => other.toLowerCase() === tag.toLowerCase())) continue;
    tags.push(tag);
  }
  return tags;
}
