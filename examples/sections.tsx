import { useEffect, useState } from 'react';
import { SectionLayout, SectionNav, type Section } from '@/components/ui/sections';

const SECTIONS: Section[] = [
  { key: 'account', label: 'Account', icon: 'user' },
  { key: 'appearance', label: 'Appearance', icon: 'sliders' },
  { key: 'backups', label: 'Backups', icon: 'server', group: 'Data' },
];

const sectionInAddress = () => SECTIONS.find(({ key }) => location.hash === `#settings/${key}`) ?? SECTIONS[0]!;

export function SettingsPage() {
  const [section, setSection] = useState(SECTIONS[0]!);

  useEffect(() => {
    const follow = () => setSection(sectionInAddress());
    follow();
    window.addEventListener('hashchange', follow);
    return () => window.removeEventListener('hashchange', follow);
  }, []);

  return (
    <SectionLayout nav={<SectionNav base="#settings" sections={SECTIONS} current={section.key} label="Settings" />}>
      <div className="fui-sections__body"><h2>{section.label}</h2></div>
    </SectionLayout>
  );
}
