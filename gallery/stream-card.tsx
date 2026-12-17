import { StreamCard, StreamCards, type StreamFact } from '@/components/ui/stream-card';
import type { Meta } from './meta';

const FACTS: StreamFact[][] = [
  [['Product', 'Web browser'], ['Player', 'Firefox'], ['Quality', 'Original (8.8 Mbps)']],
  [['Stream', 'Transcode'], ['Video', 'HEVC → H264 1080p'], ['Audio', 'EAC3 5.1 → AAC Stereo']],
  [['Location', 'LAN'], ['Bandwidth', '8.8 Mbps']],
];

export const meta: Meta = {
  name: 'stream-card',
  purpose: 'Shows one stream as it plays: what and how it plays, where from, how far it has got and who is watching.',
  use: 'What is playing now on a server, a card per stream, each one’s clock moved by its page.',
  avoid: 'A play that has ended (a row of history). A title that is not playing (media-card).',
  variants: ['with art behind it', 'a conversion ahead of the position', 'paused'],
  states: ['playing (a play sign)', 'paused (a pause sign)'],
  a11y: 'An article; the details are a description list, the bar a progressbar with its value.',
  props: {
    StreamCard: {
      'title, href': 'What is playing, and where its title leads',
      'sub, subIcon': 'A second line, and the icon before it',
      who: 'Who is watching',
      paused: 'A pause sign rather than a play sign',
      poster: 'A <Poster>',
      art: 'The address of a picture drawn dimmed behind the details',
      tile: 'What stands in the corner: the app’s <Tile>',
      facts: 'Groups of [label, value], a gap between the groups',
      'eta, time': 'When it ends, and the position in words',
      'progress, buffer': 'From 0 to 1: how far it has got, and how far ahead a conversion is',
    },
    StreamCards: { children: 'The cards, in a grid' },
  },
  playground: {
    controls: [
      { key: 'paused', label: 'Paused' },
      { key: 'buffer', label: 'Converting ahead', on: true },
    ],
    render: ({ paused, buffer }) => (
      <StreamCards>
        <StreamCard
          title="Big Buck Bunny"
          href="#"
          sub="2008"
          subIcon="film"
          who="alice"
          paused={paused}
          poster={<span className="fui-stream-card__demo-poster" aria-hidden="true" />}
          facts={FACTS}
          eta="ETA: 21:40"
          time="45:58 / 1:45:00"
          progress={0.44}
          buffer={buffer ? 0.6 : null}
        />
      </StreamCards>
    ),
  },
};
