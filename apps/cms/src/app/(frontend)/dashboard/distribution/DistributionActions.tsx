'use client';

import { useState, useTransition } from 'react';
import { AddChannelModal } from './AddChannelModal';
import { getPublishedPostsAction, type PostOption } from './actions';

export function AddChannelButton() {
  const [open, setOpen] = useState(false);
  const [posts, setPosts] = useState<PostOption[]>([]);
  const [isLoading, startTransition] = useTransition();

  const handleOpen = () => {
    startTransition(async () => {
      const p = await getPublishedPostsAction();
      setPosts(p);
      setOpen(true);
    });
  };

  return (
    <>
      <button
        type="button"
        className="btn btn--primary"
        onClick={handleOpen}
        disabled={isLoading}
      >
        {isLoading ? 'Loading…' : '+ New distribution'}
      </button>
      {open && (
        <AddChannelModal posts={posts} onClose={() => setOpen(false)} />
      )}
    </>
  );
}
