import { Button } from '@/components/ui/button';
import { Swatch } from '@/components/ui/swatch';

export function PaletteButton() {
  return (
    <Button>
      <Swatch colours={['var(--series-1)', 'var(--series-2)', 'var(--series-3)']} />
      Washi
    </Button>
  );
}
