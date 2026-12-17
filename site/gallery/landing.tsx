import { useMemo, useState } from 'react';
import { COMPONENTS } from 'finui:components';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ChipChoice } from '@/components/ui/chip';
import { CodeLine } from '@/components/ui/code-block';
import { Hero } from '@/components/ui/hero';
import { Icon } from '@/components/ui/icon';
import { Swatch } from '@/components/ui/swatch';
import { BLOCKS } from '@/blocks';
import { coloursOf, encode, overlay, styleChoice } from '@/create/preset';
import { at, installLine } from '../addresses';
import { located, PRESETS } from '../presets';
import { PreviewFrame } from '../preview-frame';
import type { Scheme } from '../theme';
import galleryCss from './gallery.css?source';
import { BlockIndex, ComponentIndex } from './indexes';
import { LivingRoom } from './living-room';

const LOOKS = PRESETS.styles.map((style) => {
  const choice = styleChoice(PRESETS, style);
  return { ...style, code: encode(choice), css: located(overlay(PRESETS, choice)), colours: coloursOf(PRESETS, choice) };
});

/** What FinUI is, shown rather than told: a page of an app built from it, which any of FinUI create's whole looks restyles
 *  in place, the one line that installs the look picked, and every block and component a click away. */
export function Landing({ scheme }: { scheme: Scheme }) {
  const [picked, setPicked] = useState('washi');
  const look = LOOKS.find((l) => l.key === picked) ?? LOOKS[0]!;
  // FinUI as it ships needs no code; any other look is its code.
  const code = look.css ? look.code : undefined;
  const page = useMemo(() => <LivingRoom />, []);

  return (
    <>
      <Hero
        className="landing-hero"
        title="The parts FinStats is made of, yours to take."
        lede={`${COMPONENTS.length} components and ${BLOCKS.length} blocks for React, in TypeScript and plain CSS: no dependencies, light and dark from one set of tokens. Copy them into a project and change anything.`}
        actions={
          <>
            <Button href="#/components" variant="primary">Browse components</Button>
            <Button href={at(code ? `create/?preset=${code}` : 'create/')}><Icon name="sliders" size={14} />Make it yours</Button>
          </>
        }
        aside={
          <Card flush className="landing-preview">
            <PreviewFrame title="A page built with FinUI, in the look picked" scheme={scheme} look={look.css} layout={galleryCss} bodyClassName="landing-preview__body">
              {page}
            </PreviewFrame>
          </Card>
        }
      >
        <div className="landing-looks">
          <p className="muted">Try a look on the page beside this</p>
          <ChipChoice
            label="A look"
            value={picked}
            onChange={setPicked}
            options={LOOKS.map((l) => ({ value: l.key, label: l.label, lead: <Swatch colours={l.colours} /> }))}
          />
          <p className="muted">{look.blurb}</p>
        </div>
        <CodeLine text={installLine(code)} label="Copy the install line" className="landing-install" />
      </Hero>
      <BlockIndex />
      <ComponentIndex />
    </>
  );
}
