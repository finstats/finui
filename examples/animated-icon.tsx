import { useState } from 'react';
import { AnimatedIcon } from '@/components/ui/animated-icon';
import { Button } from '@/components/ui/button';

export function FavouriteButton() {
  const [loved, setLoved] = useState(false);

  return (
    <Button aria-pressed={loved} onClick={() => setLoved(!loved)}>
      <AnimatedIcon key={String(loved)} name="heart" size={14} play={loved ? 'once' : 'hover'} />
      {loved ? 'A favourite' : 'Add to favourites'}
    </Button>
  );
}
