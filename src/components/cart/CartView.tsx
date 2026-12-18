'use client';

import Link from 'next/link';
import { qtyInCart, useShop } from '@/lib/store';
import CartLineItem from '@/components/cart/CartLineItem';
import CartSummary from '@/components/cart/CartSummary';
import CouponForm from '@/components/cart/CouponForm';
import FreeShippingProgress from '@/components/cart/FreeShippingProgress';
import { useCartDetails } from '@/components/cart/useCartDetails';

export default function CartView() {
  const { isLoading, error, lines, coupon, summary, itemCount } = useCartDetails();
  const cart = useShop((state) => state.cart);

  if (isLoading) {
    return (
      <p role="status" className="py-10 text-[var(--muted)]">
        正在載入購物車…
      </p>
    );
  }

  if (error) {
    return (
      <p role="alert" className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-6 font-bold">
        {error.message}
      </p>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] px-6 py-14 text-center">
        <p className="m-0 text-lg font-bold">購物車還是空的</p>
        <p className="mb-5 mt-2 text-[var(--muted)]">去挑一件喜歡的家具吧。</p>
        <Link
          href="/search"
          className="inline-flex min-h-12 items-center justify-center rounded-full bg-[var(--accent)] px-[26px] font-bold text-[var(--accent-ink)]"
        >
          開始逛逛
        </Link>
      </div>
    );
  }

  // 伺服器以「同商品各顏色加總」檢查庫存，這裡用同一個規則決定能不能結帳。
  const overStockNames = lines
    .filter((line, index) => lines.findIndex((other) => other.product.id === line.product.id) === index)
    .filter((line) => qtyInCart(cart, line.product.id) > line.product.stock)
    .map((line) => line.product.name);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px] lg:items-start">
      <section aria-labelledby="cart-items-heading">
        <h2 id="cart-items-heading" className="sr-only">
          購物車品項（{itemCount} 件）
        </h2>
        <ul className="m-0 list-none border-t border-[var(--line)] p-0">
          {lines.map((line) => (
            <CartLineItem key={`${line.item.productId}-${line.item.colour}`} line={line} />
          ))}
        </ul>
      </section>

      <aside
        aria-labelledby="cart-summary-heading"
        className="flex flex-col gap-4 rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-5 lg:sticky lg:top-6"
      >
        <h2 id="cart-summary-heading" className="m-0 text-xl">
          訂單摘要
        </h2>
        <FreeShippingProgress summary={summary} />
        <CouponForm coupon={coupon} />
        <CartSummary summary={summary} coupon={coupon} />
        {overStockNames.length > 0 ? (
          <div>
            <button
              type="button"
              disabled
              aria-describedby="checkout-blocked"
              className="inline-flex min-h-12 w-full cursor-not-allowed items-center justify-center rounded-full bg-[var(--accent)] px-[26px] font-bold text-[var(--accent-ink)] opacity-50"
            >
              前往結帳 →
            </button>
            <p id="checkout-blocked" className="mb-0 mt-2 text-[13px] font-bold text-[var(--sale)]">
              {overStockNames.join('、')}的數量超過庫存，請先調整數量再結帳。
            </p>
          </div>
        ) : (
          <Link
            href="/checkout"
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-[26px] font-bold text-[var(--accent-ink)]"
          >
            前往結帳 →
          </Link>
        )}
        <p className="m-0 text-xs text-[var(--muted)]">金額為預估，送出訂單時由伺服器依最新價格重新計算。</p>
      </aside>
    </div>
  );
}
