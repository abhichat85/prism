'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';

type State = 'idle' | 'sending' | 'sent' | 'error';

export function ContactForm() {
  const [state, setState] = useState<State>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState('sending');
    setErrorMessage('');

    const formData = new FormData(e.currentTarget);
    const payload = {
      name: String(formData.get('name') ?? ''),
      email: String(formData.get('email') ?? ''),
      company: String(formData.get('company') ?? ''),
      message: String(formData.get('message') ?? ''),
    };

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        throw new Error(data.error ?? 'Submission failed');
      }
      setState('sent');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unknown error');
      setState('error');
    }
  }

  if (state === 'sent') {
    return (
      <div className="bg-surface-1 border border-[var(--pulse-indigo-border)] rounded-xl p-8 text-center">
        <div className="text-[20px] font-bold text-text-1 mb-2">Got it. ✓</div>
        <p className="text-[14px] text-text-2">We'll be back to you within one business day.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <Field label="Your name" id="name" name="name" required />
      <Field label="Email" id="email" name="email" type="email" required />
      <Field label="Company (optional)" id="company" name="company" />
      <FieldText label="Message" id="message" name="message" required />

      {state === 'error' && (
        <p className="text-[13px] text-status-red">Something went wrong: {errorMessage}</p>
      )}

      <Button type="submit" disabled={state === 'sending'}>
        {state === 'sending' ? 'Sending…' : 'Send →'}
      </Button>
    </form>
  );
}

function Field({
  label,
  id,
  name,
  type = 'text',
  required,
}: {
  label: string;
  id: string;
  name: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-[12px] font-semibold text-text-2 mb-2">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        required={required}
        className="w-full bg-surface-2 border border-[var(--pulse-border)] rounded-lg px-4 py-2.5 text-[14px] text-text-1 placeholder:text-text-3 focus:outline-none focus:border-[var(--pulse-indigo-border)] focus:ring-2 focus:ring-indigo/30"
      />
    </div>
  );
}

function FieldText({
  label,
  id,
  name,
  required,
}: {
  label: string;
  id: string;
  name: string;
  required?: boolean;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-[12px] font-semibold text-text-2 mb-2">
        {label}
      </label>
      <textarea
        id={id}
        name={name}
        required={required}
        rows={5}
        className="w-full bg-surface-2 border border-[var(--pulse-border)] rounded-lg px-4 py-3 text-[14px] text-text-1 placeholder:text-text-3 focus:outline-none focus:border-[var(--pulse-indigo-border)] focus:ring-2 focus:ring-indigo/30 resize-y"
      />
    </div>
  );
}
