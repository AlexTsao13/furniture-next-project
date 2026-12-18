'use client';

import { useRef, useState } from 'react';
import { useShop, useShopHydrated } from '@/lib/store';
import MiniCartDialog from '@/components/cart/MiniCartDialog';
import { badgeClass, headerIconClass } from '@/components/layout/headerStyles';

export default function CartButton() {
  const hydrated = useShopHydrated();
  const count = useShop((state) => state.cart.reduce((sum, item) => sum + item.qty, 0));
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const shownCount = hydrated ? count : 0;

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`開啟購物車，目前 ${shownCount} 件`}
        aria-haspopup="dialog"
        className={headerIconClass}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 8H6.2" />
          <circle cx="9" cy="20" r="1.4" />
          <circle cx="17" cy="20" r="1.4" />
        </svg>
        {shownCount > 0 && (
          <span aria-hidden="true" className={badgeClass}>
            {shownCount}
          </span>
        )}
      </button>
      <MiniCartDialog
        open={open}
        onClose={() => {
          setOpen(false);
          buttonRef.current?.focus();
        }}
      />
    </>
  );
}
