import { AnimatedIcon } from '@/components/ui/animated-icon';
import { Button } from '@/components/ui/button';
import { iconNames } from '@/lib/icons';
import type { Meta } from './meta';

export const meta: Meta = {
  name: 'animated-icon',
  purpose: 'An icon that moves: drawn in, doing what it is about (refresh turns, download drops into its tray, a heart beats) and drawn out again.',
  use: 'On hover, once, to say a control is alive (<IconMotion /> does it for every icon in anything pressable); busy, a refresh turning until its answer is in; looped, where something is happening and the icon says what. Every icon has one.',
  avoid: 'Beside text people read for long: something moving for ever pulls the eye. Several on one screen at once. Anything a spinner says better.',
  variants: ['loop', 'once on hover', 'once', 'busy', 'any size'],
  states: ['at rest it is the static icon', 'still with reduced motion', 'still with Motion: Off (--icon-cycle 0s)'],
  a11y: 'aria-hidden unless given a label, as a static icon is. Reduced motion and Motion: Off leave the static icon.',
  props: {
    AnimatedIcon: {
      name: 'Any icon there is',
      size: 'Its width and height, in px; 16 unless told',
      play: "'loop' | 'hover' (once per hover) | 'once'",
      label: 'What it means, for an icon that stands alone: role="img" with that name',
      busy: 'A turning icon turns on for as long as this is true, then ends its turn',
    },
    IconMotion: { '<IconMotion />': 'One of it at the app’s root: every <Icon> in something pressable moves on hover, now and later' },
    'animateWithin(root, { play })': { '→ () => void': 'The same for one part of a page that React does not draw; answers how to stop' },
    'animatedSvg(name, css, { size, cycle })': {
      '→ string': 'In animated-icon.svg: the icon, moving, as markup for a .svg of its own. css is the text of animated-icon.css, and only the rules it uses go in',
    },
    'node tools/build-icons.mjs <folder>': { '→ files': 'Every icon as <name>.svg and animated/<name>.svg; the site serves them at icons/' },
    CSS: { '--icon-cycle': 'How long one cycle takes (the Motion choice of a preset sets it)' },
  },
  playground: {
    controls: [
      { key: 'name', label: 'Icon', choices: iconNames().map((name) => [name, name]) },
      { key: 'play', label: 'Play', choices: [['loop', 'Loop'], ['hover', 'On hover'], ['once', 'Once']] },
      { key: 'size', label: 'Size', choices: [[48, 'Large'], [24, 'Medium'], [16, 'Small']] },
    ],
    render: ({ name, play, size }) => (
      <div className="fui-animated-icon__demo" key={`${name} ${play}`}>
        <AnimatedIcon name={name} play={play} size={size} label={name} />
        <Button><AnimatedIcon name={name} play={play} />{name}</Button>
      </div>
    ),
  },
};
