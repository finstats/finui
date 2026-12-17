import { Fact, Facts } from '@/components/ui/facts';

export function FileFacts() {
  return (
    <Facts>
      <Fact label="Resolution">1080p HEVC</Fact>
      <Fact label="Size" mono>4.1 GB</Fact>
      <Fact label="Subtitles" />
      <Fact label="Path" wide mono>/media/films/Sintel (2010)/Sintel.mkv</Fact>
    </Facts>
  );
}
