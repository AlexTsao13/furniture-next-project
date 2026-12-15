'use client';

import Link from 'next/link';
import { formatPrice } from '../../lib/format';
import { useLastOrder } from '../../lib/last-order';

export default function OrderResult() {
  const lastOrder = useLastOrder();

  if (lastOrder.status === 'loading') {
    return (
      <p role="status" className="py-10 text-[var(--muted)]">
        正在載入訂單…
      </p>
    );
  }

  if (lastOrder.status === 'missing') {
    return (
      <div className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] px-6 py-14 text-center">
        <h1 className="m-0 text-2xl">找不到訂單資訊</h1>
        <p className="mb-5 mt-2 text-[var(--muted)]">訂單資訊只保留在下單的這個分頁。</p>
        <Link
          href="/"
          className="inline-flex min-h-12 items-center justify-center rounded-full bg-[var(--accent)] px-[26px] font-bold text-[var(--accent-ink)]"
        >
          回首頁
        </Link>
      </div>
    );
  }

  const { order } = lastOrder;

  return (
    <div className="mx-auto max-w-[640px] rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-8">
      <div aria-hidden="true" className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-[var(--accent)] text-3xl text-[var(--accent-ink)]">
        ✓
      </div>
      <h1 className="m-0 text-center text-[clamp(24px,4vw,32px)]">訂單成立，謝謝你 {order.recipientName}</h1>
      <p className="mb-6 mt-2 text-center text-[var(--muted)]">
        訂單編號 <b className="text-[var(--ink)]">{order.orderId}</b>
      </p>

      <h2 className="mb-2 mt-0 text-lg">訂購品項</h2>
      <ul className="m-0 list-none p-0 text-sm">
        {order.lines.map((line) => (
          <li key={`${line.productId}-${line.colour}`} className="flex justify-between gap-3 border-b border-[var(--line)] py-2">
            <span>
              {line.name}
              <span className="block text-xs text-[var(--muted)]">
                {line.colourName}・數量 {line.qty}
              </span>
            </span>
            <span>{formatPrice(line.lineTotal)}</span>
          </li>
        ))}
      </ul>

      <dl className="mb-0 mt-3 text-sm">
        <div className="flex justify-between py-1 text-[var(--muted)]">
          <dt>小計</dt>
          <dd className="m-0">{formatPrice(order.subtotal)}</dd>
        </div>
        {order.discount > 0 && (
          <div className="flex justify-between py-1 text-[var(--muted)]">
            <dt>優惠碼折扣（{order.couponCode}）</dt>
            <dd className="m-0">−{formatPrice(order.discount)}</dd>
          </div>
        )}
        <div className="flex justify-between py-1 text-[var(--muted)]">
          <dt>運費</dt>
          <dd className="m-0">{order.shipping ? formatPrice(order.shipping) : '免運'}</dd>
        </div>
        <div className="mt-2 flex justify-between border-t border-dashed border-[var(--line)] pt-3 text-[19px] font-black">
          <dt>應付金額</dt>
          <dd className="m-0">{formatPrice(order.total)}</dd>
        </div>
        <div className="flex justify-between py-1 text-[var(--muted)]">
          <dt>付款方式</dt>
          <dd className="m-0">{order.paymentMethod}</dd>
        </div>
      </dl>

      <p className="mb-0 mt-4 rounded-xl bg-[var(--surface2)] p-3 text-[13px] text-[var(--muted)]">作品展示，不會實際付款。</p>
      <p className="mb-6 mt-3 text-sm leading-[1.8]">我們將在 1–2 個工作天內與你聯繫，確認配送與安裝時間。</p>
      <Link
        href="/search"
        className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[var(--accent)] px-[26px] font-bold text-[var(--accent-ink)]"
      >
        繼續逛逛
      </Link>
    </div>
  );
}
