import type { Coupon } from '../../lib/coupons';
import { formatPrice } from '../../lib/format';
import type { PriceSummary } from '../../lib/pricing';

export default function CartSummary({ summary, coupon }: { summary: PriceSummary; coupon: Coupon | null }) {
  return (
    <dl className="m-0 text-sm">
      <div className="flex justify-between py-1 text-[var(--muted)]">
        <dt>小計</dt>
        <dd className="m-0">{formatPrice(summary.subtotal)}</dd>
      </div>
      {summary.discount > 0 && coupon && (
        <div className="flex justify-between py-1 text-[var(--muted)]">
          <dt>優惠碼折扣（{coupon.label}）</dt>
          <dd className="m-0">−{formatPrice(summary.discount)}</dd>
        </div>
      )}
      <div className="flex justify-between py-1 text-[var(--muted)]">
        <dt>運費</dt>
        <dd className="m-0">{summary.shipping ? formatPrice(summary.shipping) : '免運'}</dd>
      </div>
      <div className="mt-2 flex justify-between border-t border-dashed border-[var(--line)] pt-3 text-[19px] font-black text-[var(--ink)]">
        <dt>總計</dt>
        <dd className="m-0">{formatPrice(summary.total)}</dd>
      </div>
    </dl>
  );
}
