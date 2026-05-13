'use client';

import { useState } from 'react';
import { AddChannelModal } from './AddChannelModal';

export function AddChannelButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="btn btn--primary" onClick={() => setOpen(true)}>
        + New distribution
      </button>
      {open && <AddChannelModal onClose={() => setOpen(false)} />}
    </>
  );
}
