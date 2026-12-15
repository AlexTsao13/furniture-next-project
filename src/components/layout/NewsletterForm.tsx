'use client';

import { useState } from 'react';
import { useToast } from '../../lib/toast-store';

export default function NewsletterForm() {
  const [email, setEmail] = useState('');
  const showToast = useToast((state) => state.show);

  return (
    <form
      className="flex gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        showToast('訂閱成功，新品消息會寄到你的信箱');
        setEmail('');
      }}
    >
      <input
        type="email"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="你的 Email"
        aria-label="Email"
        autoComplete="email"
        className="min-h-11 min-w-0 flex-1 rounded-full border border-[var(--line)] bg-[var(--bg)] px-4"
      />
      <button type="submit" className="inline-flex min-h-12 items-center rounded-full bg-[var(--accent)] px-[26px] font-bold text-[var(--accent-ink)]">
        訂閱
      </button>
    </form>
  );
}
