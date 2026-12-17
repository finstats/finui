import { Icon } from '@/components/ui/icon';

const FACTS = [
  { icon: 'film', text: '214 films' },
  { icon: 'tv', text: '38 shows' },
  { icon: 'clock', text: '1,120 hours watched' },
] as const;

export function LibraryFacts() {
  return (
    <ul>
      {FACTS.map(({ icon, text }) => (
        <li key={text}><Icon name={icon} size={14} /> {text}</li>
      ))}
    </ul>
  );
}
