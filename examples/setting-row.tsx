import { useState } from 'react';
import { SettingRow } from '@/components/ui/setting-row';
import { Toggle } from '@/components/ui/toggle';

export function PublicProfileSetting() {
  const [on, setOn] = useState(false);

  return (
    <SettingRow id="public-profile" label="Public profile" help="Anyone with the link sees your totals.">
      <Toggle checked={on} onChange={setOn} aria-labelledby="public-profile-label" aria-describedby="public-profile-help" />
    </SettingRow>
  );
}
