import { useState } from 'react';
import { Toggle } from '@/components/ui/toggle';

export function PublicProfileSetting() {
  const [isPublic, setPublic] = useState(false);

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <Toggle checked={isPublic} onChange={setPublic} aria-labelledby="public-profile" />
      <span id="public-profile">{isPublic ? 'Anyone with the link sees your totals' : 'Only you see your totals'}</span>
    </div>
  );
}
