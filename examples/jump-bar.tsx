import { useState } from 'react';
import { JumpBar } from '@/components/ui/jump-bar';

const CHAPTERS = [
  { title: 'Part one', items: [{ key: '1', label: 'Launch', note: '12 min' }, { key: '2', label: 'The long dark', note: '18 min' }] },
  { title: 'Part two', items: [{ key: '3', label: 'A signal', note: '9 min' }, { key: '4', label: 'Home', note: '21 min' }] },
];

export function ChapterBar() {
  const [chapter, setChapter] = useState('2');

  const goTo = (key: string) => {
    setChapter(key);
    document.getElementById(`chapter-${key}`)?.scrollIntoView({ behavior: 'smooth' });
  };

  return <JumpBar label="Chapters" groups={CHAPTERS} value={chapter} onChange={goTo} newer="Previous chapter" older="Next chapter" />;
}
