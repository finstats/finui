import { useState } from 'react';
import { Checkbox, ChoiceGroup } from '@/components/ui/choice';

const KINDS = [
  { value: 'films', label: 'Films' },
  { value: 'shows', label: 'Shows', help: 'Every episode' },
  { value: 'music', label: 'Music', help: 'Albums and tracks' },
];
const ALL = KINDS.map((kind) => kind.value);

export function WhatToCount() {
  const [counted, setCounted] = useState(['films', 'shows']);
  const all = counted.length === ALL.length;

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <Checkbox
        label="Count everything"
        checked={all}
        mixed={!all && counted.length > 0}
        onChange={(checked) => setCounted(checked ? ALL : [])}
      />
      <ChoiceGroup label="What to count" kind="checkbox" options={KINDS} value={counted} onChange={setCounted} />
    </div>
  );
}
