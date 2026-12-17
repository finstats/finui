/** 'stat-tile' → 'Stat tile'. */
export const nameOf = (key: string): string => {
  const words = key.replaceAll('-', ' ');
  return words[0]!.toUpperCase() + words.slice(1);
};

/** The first sentence of a text: enough for a card. */
export const sentenceOf = (text: string): string => text.split(/(?<=\.)\s/)[0]!;

/** 'code-block' → 'CodeBlock', as its file exports it. */
export const exportOf = (key: string): string => key.split('-').map((word) => word[0]!.toUpperCase() + word.slice(1)).join('');
