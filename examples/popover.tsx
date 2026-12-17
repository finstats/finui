import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Popover } from '@/components/ui/popover';

const ORDERS = ['Newest first', 'Most played', 'By name'];

export function SortPopover() {
  const [order, setOrder] = useState(ORDERS[0]);

  return (
    <Popover trigger={<Button size="sm">{order}</Button>} label="Sort the list" align="end">
      {(close) => ORDERS.map((name) => (
        <Button
          key={name}
          block
          variant="ghost"
          onClick={() => {
            setOrder(name);
            close();
          }}
        >
          {name}
        </Button>
      ))}
    </Popover>
  );
}
