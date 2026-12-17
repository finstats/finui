import { Button } from '@/components/ui/button';
import { CodeLine } from '@/components/ui/code-block';
import { Hero } from '@/components/ui/hero';

export function LandingHero() {
  return (
    <Hero
      title="Film night, planned."
      lede="Everybody puts a film on the list; the list picks one."
      actions={
        <>
          <Button variant="primary" href="#/start">Start a list</Button>
          <Button href="#/how">How it works</Button>
        </>
      }
    >
      <CodeLine text="docker run -p 8080:8080 example/film-night" />
    </Hero>
  );
}
