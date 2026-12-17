import { useState } from 'react';
import { Tabs } from '@/components/ui/tabs';

export function FilmTabs() {
  const [tab, setTab] = useState('overview');

  return (
    <Tabs
      label="Big Buck Bunny"
      value={tab}
      onChange={setTab}
      tabs={[
        { key: 'overview', label: 'Overview', panel: <p>A short film about a large rabbit, 2008.</p> },
        { key: 'plays', label: 'Plays', count: 31, panel: <p>31 plays by 5 people.</p> },
        { key: 'files', label: 'Files', count: 2, panel: <p>1080p and 4K.</p> },
      ]}
    />
  );
}
