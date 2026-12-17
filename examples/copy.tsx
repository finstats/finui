import { CopyButton } from '@/components/ui/copy';

const ADDRESS = 'http://192.168.1.10:8096';

export function ServerAddress() {
  return (
    <span className="fui-copy__row">
      <code>{ADDRESS}</code>
      <CopyButton text={ADDRESS} label="Copy the address" />
    </span>
  );
}
