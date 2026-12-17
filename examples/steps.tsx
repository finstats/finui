import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Steps } from '@/components/ui/steps';

const STEPS = [{ label: 'Address' }, { label: 'Sign in' }, { label: 'Done' }];

export function SetupWizard() {
  const [current, setCurrent] = useState(0);
  const done = STEPS.map((_, i) => i).filter((i) => i < current);

  return (
    <>
      <Steps steps={STEPS} current={current} done={done} onGo={setCurrent} />
      <Button variant="primary" disabled={current === STEPS.length - 1} onClick={() => setCurrent(current + 1)}>
        Next
      </Button>
    </>
  );
}
