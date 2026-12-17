import { Avatar } from '@/components/ui/avatar';
import { PageHeader } from '@/components/ui/page-header';

export function PersonHeader() {
  return (
    <PageHeader
      title="alice"
      sub="Watched 41 hours this month"
      right={<Avatar name="alice" size={56} />}
    />
  );
}
