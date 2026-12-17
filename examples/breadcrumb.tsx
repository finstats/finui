import { Breadcrumb } from '@/components/ui/breadcrumb';

export function EpisodeTrail() {
  return (
    <Breadcrumb
      items={[
        { label: 'Home', href: '#/' },
        { label: 'Libraries', href: '#/libraries' },
        { label: 'Shows', href: '#/libraries/shows' },
        { label: 'Low Orbit', href: '#/shows/low-orbit' },
        { label: 'Season 2', href: '#/shows/low-orbit/2' },
        { label: 'Episode 5' },
      ]}
    />
  );
}
