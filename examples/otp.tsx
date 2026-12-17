import { useState } from 'react';
import { Otp } from '@/components/ui/otp';

export function PairTelevision() {
  const [tries, setTries] = useState(0);
  const [paired, setPaired] = useState(false);

  function check(code: string) {
    if (code === '123456') setPaired(true);
    else setTries(tries + 1);
  }

  if (paired) return <p>The television is paired.</p>;
  return (
    <div>
      {/* Another key is another, empty, code. */}
      <Otp key={tries} label="Pairing code" grouped onComplete={check} />
      <p role="status">{tries ? 'That is not the code. Try 123456.' : 'Type the code the television shows.'}</p>
    </div>
  );
}
