// 前後端共用的計價規則。只能有 import type，讓 Node 可以直接執行這個檔案做檢查。
import type { Coupon } from '@/lib/coupons';

/** 折扣後金額達到這個數字就免運 */
export const FREE_SHIPPING_THRESHOLD = 15000;
/** 未達免運門檻時的運費 */
export const SHIPPING_FEE = 800;

export interface PriceableItem {
  unitPrice: number;
  qty: number;
}

export interface PriceSummary {
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  /** 還差多少達到免運，已達到時為 0 */
  amountToFreeShipping: number;
}

export function calculateTotals(
  items: PriceableItem[],
  coupon: Pick<Coupon, 'percentOff'> | null,
): PriceSummary {
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
  const discount = coupon ? Math.round((subtotal * coupon.percentOff) / 100) : 0;
  const afterDiscount = subtotal - discount;
  const shipping = subtotal === 0 ? 0 : afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;

  return {
    subtotal,
    discount,
    shipping,
    total: afterDiscount + shipping,
    amountToFreeShipping: Math.max(0, FREE_SHIPPING_THRESHOLD - afterDiscount),
  };
}
