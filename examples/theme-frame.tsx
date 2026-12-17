import { Button } from '@/components/ui/button';
import { ThemeFrame } from '@/components/ui/theme-frame';

export function BothThemes() {
  return (
    <>
      {(['light', 'dark'] as const).map((scheme) => (
        <ThemeFrame key={scheme} scheme={scheme}>
          <p>Always {scheme}</p>
          <Button variant="primary">Read again</Button>
        </ThemeFrame>
      ))}
    </>
  );
}
