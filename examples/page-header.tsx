import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/ui/page-header';

export function LibrariesHeader() {
  return (
    <PageHeader
      title="Libraries"
      sub="What is on the server, and how much of it gets watched"
      right={<Badge>3 libraries</Badge>}
    />
  );
}
