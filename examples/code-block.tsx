import { CodeBlock } from '@/components/ui/code-block';

const COMPOSE = `services:
  media:
    image: example/media-server
    ports: ["8096:8096"]
`;

export function ComposeFile() {
  return (
    <CodeBlock
      label="Run it yourself"
      note="Save it as compose.yml, then start it."
      panes={[
        { key: 'yaml', label: 'compose.yml', text: COMPOSE },
        { key: 'sh', label: 'Terminal', text: 'docker compose up -d' },
      ]}
    />
  );
}
