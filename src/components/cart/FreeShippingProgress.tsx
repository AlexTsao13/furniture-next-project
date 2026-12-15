import { formatPrice } from '../../lib/format';
import { FREE_SHIPPING_THRESHOLD, type PriceSummary } from '../../lib/pricing';

export default function FreeShippingProgress({ summary }: { summary: PriceSummary }) {
  const afterDiscount = summary.subtotal - summary.discount;
  const percent = Math.min(100, Math.round((afterDiscount / FREE_SHIPPING_THRESHOLD) * 100));

  return (
    <div>
      {summary.amountToFreeShipping > 0 ? (
        <p className="m-0 text-sm">
          再買 <b>{formatPrice(summary.amountToFreeShipping)}</b> 即可免運費
        </p>
      ) : (
        <p className="m-0 text-sm font-bold text-[var(--accent)]">已達免運門檻</p>
      )}
      <div
        role="progressbar"
        aria-label="免運進度"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="my-2 h-[7px] overflow-hidden rounded-full bg-[var(--surface2)]"
      >
        <i className="block h-full rounded-full bg-[var(--accent)] transition-all" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
