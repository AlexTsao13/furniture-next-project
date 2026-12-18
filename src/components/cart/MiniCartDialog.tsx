'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { formatPrice } from '@/lib/format';
import CartLineItem from '@/components/cart/CartLineItem';
import FreeShippingProgress from '@/components/cart/FreeShippingProgress';
import { useCartDetails } from '@/components/cart/useCartDetails';

const primaryLink =
  'inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[var(--accent)] px-[26px] font-bold text-[var(--accent-ink)]';
const secondaryLink =
  'inline-flex min-h-12 w-full items-center justify-center rounded-full border border-[var(--line)] px-[26px] font-bold text-[var(--ink)]';

function MiniCartContent({ close }: { close: () => void }) {
  const { isLoading, lines, summary, itemCount } = useCartDetails();

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-[var(--line)] px-5 py-[18px]">
        <h2 id="mini-cart-heading" className="m-0 text-xl">
          購物車{itemCount > 0 ? `（${itemCount} 件）` : ''}
        </h2>
        <button
          type="button"
          onClick={close}
          aria-label="關閉購物車"
          className="grid h-10 w-10 place-items-center rounded-full border border-[var(--line)] bg-[var(--bg)] text-[17px]"
        >
          ✕
        </button>
      </div>

      {isLoading ? (
        <p role="status" className="px-5 py-10 text-[var(--muted)]">
          正在載入購物車…
        </p>
      ) : lines.length === 0 ? (
        <div className="px-5 py-14 text-center">
          <p className="m-0 leading-[1.8] text-[var(--muted)]">購物車還是空的。</p>
          <Link href="/search" onClick={close} className={`${primaryLink} mt-5`}>
            開始逛逛
          </Link>
        </div>
      ) : (
        <>
          <ul className="m-0 flex-1 list-none overflow-auto px-5 py-0">
            {lines.map((line) => (
              <CartLineItem key={`${line.item.productId}-${line.item.colour}`} line={line} compact />
            ))}
          </ul>
          <div className="border-t border-[var(--line)] px-5 py-[18px]">
            <FreeShippingProgress summary={summary} />
            <div className="mb-3.5 flex justify-between text-sm">
              <span className="text-[var(--muted)]">小計</span>
              <b>{formatPrice(summary.subtotal)}</b>
            </div>
            <div className="grid gap-2.5">
              <Link href="/checkout" onClick={close} className={primaryLink}>
                前往結帳 →
              </Link>
              <Link href="/cart" onClick={close} className={secondaryLink}>
                查看購物車
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default function MiniCartDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  const lastPathname = useRef(pathname);

  // 換頁（點品項名稱、瀏覽器上一頁）時關閉抽屜，不讓它蓋在新頁面上。
  useEffect(() => {
    if (lastPathname.current === pathname) return;
    lastPathname.current = pathname;
    dialogRef.current?.close();
  }, [pathname]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    // Esc、關閉按鈕、點背景、點連結最後都會觸發 close 事件，統一在這裡通知外層。
    const handleClose = () => onClose();
    dialog.addEventListener('close', handleClose);
    return () => dialog.removeEventListener('close', handleClose);
  }, [onClose]);

  const close = () => dialogRef.current?.close();

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="mini-cart-heading"
      onClick={(event) => {
        // 抽屜內容填滿整個 dialog，點到 dialog 本身代表點到背景。
        if (event.target === event.currentTarget) close();
      }}
      className="fixed inset-y-0 left-auto right-0 m-0 h-[100dvh] max-h-[100dvh] w-[min(430px,94vw)] max-w-none bg-[var(--surface)] p-0 text-[var(--ink)] shadow-[var(--shadow)] backdrop:bg-[rgba(15,14,12,0.52)]"
    >
      {open && <MiniCartContent close={close} />}
    </dialog>
  );
}
