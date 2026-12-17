import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/field';

export function ServerAddressForm() {
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');

  function connect(event: FormEvent) {
    event.preventDefault();
    const valid = /^https?:\/\/\S+$/.test(address);
    setError(valid ? '' : 'That is not an address: it needs http:// or https://');
  }

  return (
    <form onSubmit={connect} style={{ display: 'grid', gap: 12, justifyItems: 'start' }}>
      <FormField
        id="server-address"
        label="Address"
        placeholder="http://192.168.1.10:8096"
        help="Where your media server answers."
        inputMode="url"
        error={error}
        value={address}
        onChange={(event) => setAddress(event.target.value)}
      />
      <Button type="submit" variant="primary">Connect</Button>
    </form>
  );
}
