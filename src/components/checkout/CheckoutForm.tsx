'use client';

import { useMutation } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { z } from 'zod';
import { colourName, formatPrice } from '../../lib/format';
import { saveLastOrder } from '../../lib/last-order';
import { submitOrder } from '../../lib/queries';
import { checkoutFormSchema, PAYMENT_METHODS, type CheckoutFormValues } from '../../lib/schemas';
import { useShop } from '../../lib/store';
import CartSummary from '../cart/CartSummary';
import { useCartDetails } from '../cart/useCartDetails';

type Field = keyof CheckoutFormValues;
type FieldErrors = Partial<Record<Field, string[]>>;

const TEXT_FIELDS: { name: Exclude<Field, 'paymentMethod'>; label: string; placeholder: string; inputMode?: 'tel'; autoComplete: string }[] = [
  { name: 'name', label: '收件人姓名', placeholder: '王小明', autoComplete: 'name' },
  { name: 'phone', label: '手機', placeholder: '0912-345-678', inputMode: 'tel', autoComplete: 'tel' },
  { name: 'address', label: '配送地址', placeholder: '台北市大安區…', autoComplete: 'street-address' },
];

const inputClass = 'min-h-12 w-full rounded-xl border bg-[var(--bg)] px-3.5';

function validate(values: CheckoutFormValues): FieldErrors {
  const result = checkoutFormSchema.safeParse(values);
  return result.success ? {} : z.flattenError(result.error).fieldErrors;
}

export default function CheckoutForm() {
  const router = useRouter();
  const { isLoading, lines, coupon, summary } = useCartDetails();
  const couponCode = useShop((state) => state.couponCode);
  const clearCart = useShop((state) => state.clearCart);
  const [values, setValues] = useState<CheckoutFormValues>({ name: '', phone: '', address: '', paymentMethod: '信用卡' });
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [placedOrderId, setPlacedOrderId] = useState<string | null>(null);
  // 連點時第二次點擊可能早於按鈕停用的重新渲染，用 ref 再擋一次，確保只送出一次。
  const submittingRef = useRef(false);

  const order = useMutation({
    mutationFn: submitOrder,
    onSuccess: (placed) => {
      // 先切換畫面，避免清空購物車時閃出「購物車是空的」。
      setPlacedOrderId(placed.orderId);
      saveLastOrder(placed);
      router.replace('/checkout/result');
      clearCart();
    },
    onSettled: () => {
      submittingRef.current = false;
    },
  });

  if (placedOrderId) {
    return (
      <p role="status" className="py-10 font-bold">
        訂單已成立，正在前往結果頁…
      </p>
    );
  }

  if (isLoading) {
    return (
      <p role="status" className="py-10 text-[var(--muted)]">
        正在載入購物車…
      </p>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] px-6 py-14 text-center">
        <p className="m-0 text-lg font-bold">購物車是空的</p>
        <Link
          href="/search"
          className="mt-5 inline-flex min-h-12 items-center justify-center rounded-full bg-[var(--accent)] px-[26px] font-bold text-[var(--accent-ink)]"
        >
          開始逛逛
        </Link>
      </div>
    );
  }

  const errors = validate(values);
  const visibleError = (field: Field) => (touched[field] ? errors[field]?.[0] : undefined);
  const update = (field: Field, value: string) => setValues((current) => ({ ...current, [field]: value }));
  const touch = (field: Field) => setTouched((current) => ({ ...current, [field]: true }));

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched({ name: true, phone: true, address: true, paymentMethod: true });
    const parsed = checkoutFormSchema.safeParse(values);
    if (!parsed.success) {
      const firstField = Object.keys(z.flattenError(parsed.error).fieldErrors)[0];
      if (firstField) document.getElementById(`checkout-${firstField}`)?.focus();
      return;
    }
    if (submittingRef.current) return;
    submittingRef.current = true;
    order.mutate({
      ...parsed.data,
      items: lines.map(({ item }) => item),
      couponCode: couponCode ?? undefined,
    });
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px] lg:items-start">
      <form onSubmit={handleSubmit} noValidate aria-labelledby="checkout-form-heading">
        <h2 id="checkout-form-heading" className="mb-4 mt-0 text-xl">
          收件資料
        </h2>
        {order.isError && (
          <p role="alert" className="mb-4 mt-0 rounded-xl border border-[var(--sale)] bg-[var(--surface)] p-3.5 font-bold text-[var(--sale)]">
            {order.error.message}
          </p>
        )}

        {TEXT_FIELDS.map((field) => {
          const error = visibleError(field.name);
          return (
            <div key={field.name} className="mb-4">
              <label htmlFor={`checkout-${field.name}`} className="mb-1.5 block text-sm font-bold">
                {field.label}
              </label>
              <input
                id={`checkout-${field.name}`}
                name={field.name}
                value={values[field.name]}
                onChange={(event) => update(field.name, event.target.value)}
                onBlur={() => touch(field.name)}
                placeholder={field.placeholder}
                inputMode={field.inputMode}
                autoComplete={field.autoComplete}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${field.name}-error` : undefined}
                className={`${inputClass} ${error ? 'border-[var(--sale)]' : 'border-[var(--line)]'}`}
              />
              {error && (
                <p id={`${field.name}-error`} className="mb-0 mt-1.5 text-[13px] font-bold text-[var(--sale)]">
                  {error}
                </p>
              )}
            </div>
          );
        })}

        <fieldset
          className="mb-5 border-0 p-0"
          aria-describedby={visibleError('paymentMethod') ? 'paymentMethod-error' : 'payment-note'}
        >
          <legend className="mb-1.5 p-0 text-sm font-bold">付款方式</legend>
          <div className="grid grid-cols-2 gap-2.5">
            {PAYMENT_METHODS.map((method) => (
              <label
                key={method}
                className="flex min-h-[52px] cursor-pointer items-center gap-2 rounded-xl border border-[var(--line)] p-3.5 has-[:checked]:border-[var(--accent)]"
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value={method}
                  checked={values.paymentMethod === method}
                  onChange={() => update('paymentMethod', method)}
                  onBlur={() => touch('paymentMethod')}
                  className="h-[19px] w-[19px] accent-[var(--accent)]"
                />
                {method}
              </label>
            ))}
          </div>
          {visibleError('paymentMethod') && (
            <p id="paymentMethod-error" className="mb-0 mt-1.5 text-[13px] font-bold text-[var(--sale)]">
              {visibleError('paymentMethod')}
            </p>
          )}
          <p id="payment-note" className="mb-0 mt-2 text-[13px] text-[var(--muted)]">
            作品展示，不會實際付款。
          </p>
        </fieldset>

        <button
          type="submit"
          disabled={order.isPending}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-[26px] font-bold text-[var(--accent-ink)] disabled:cursor-wait disabled:opacity-60"
        >
          {order.isPending ? '處理中…' : `確認訂單・${formatPrice(summary.total)}`}
        </button>
      </form>

      <aside
        aria-labelledby="checkout-summary-heading"
        className="order-first flex flex-col gap-4 rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-5 lg:sticky lg:top-6 lg:order-none"
      >
        <h2 id="checkout-summary-heading" className="m-0 text-xl">
          訂單摘要
        </h2>
        <ul className="m-0 list-none p-0 text-sm">
          {lines.map(({ item, product, lineTotal }) => (
            <li key={`${item.productId}-${item.colour}`} className="flex justify-between gap-3 border-b border-[var(--line)] py-2">
              <span>
                {product.name} × {item.qty}
                <span className="block text-xs text-[var(--muted)]">{colourName(item.colour)}</span>
              </span>
              <span>{formatPrice(lineTotal)}</span>
            </li>
          ))}
        </ul>
        <CartSummary summary={summary} coupon={coupon} />
        <p className="m-0 rounded-xl bg-[var(--surface2)] p-3 text-[13px] text-[var(--muted)]">
          作品展示，不會實際付款。金額以送出時伺服器計算的結果為準。
        </p>
      </aside>
    </div>
  );
}
