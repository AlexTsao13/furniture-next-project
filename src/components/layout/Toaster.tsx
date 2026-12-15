'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { useToast } from '../../lib/toast-store';

const TOAST_DURATION = 3000;

export default function Toaster() {
  const { message, action, id, hide } = useToast();

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(hide, TOAST_DURATION);
    return () => clearTimeout(timer);
  }, [id, message, hide]);

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-6 left-1/2 z-[100] flex max-w-[92vw] -translate-x-1/2 items-center gap-3 rounded-full bg-[var(--ink)] px-[22px] py-[13px] text-center font-bold text-[var(--bg)] shadow-[var(--shadow)] transition-transform ${message ? '' : 'pointer-events-none'}`}
      style={{ transform: message ? 'translate(-50%, 0)' : 'translate(-50%, 120px)' }}
    >
      <span>{message}</span>
      {message && action && (
        <Link href={action.href} onClick={hide} className="whitespace-nowrap underline underline-offset-4">
          {action.label}
        </Link>
      )}
    </div>
  );
}
