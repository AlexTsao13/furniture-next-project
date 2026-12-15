'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { Coupon } from '../../lib/coupons';
import { calculateTotals, type PriceSummary } from '../../lib/pricing';
import type { Product } from '../../lib/products';
import { fetchCoupon, fetchProductsByIds, queryKeys } from '../../lib/queries';
import { useShop, useShopHydrated, type CartItem } from '../../lib/store';

export interface CartLine {
  item: CartItem;
  product: Product;
  lineTotal: number;
}

export interface CartDetails {
  hydrated: boolean;
  /** 還沒讀到 localStorage，或購物車有商品但商品／優惠碼資料還在載入 */
  isLoading: boolean;
  error: Error | null;
  /** 只包含找得到商品的品項 */
  lines: CartLine[];
  /** couponCode 有值且 API 驗證成功時才有 */
  coupon: Coupon | null;
  /** 只用來顯示預估金額；下單時由伺服器重新計算 */
  summary: PriceSummary;
  itemCount: number;
}

export function useCartDetails(): CartDetails {
  const hydrated = useShopHydrated();
  const cart = useShop((state) => state.cart);
  const couponCode = useShop((state) => state.couponCode);
  const productIds = [...new Set(cart.map((item) => item.productId))];

  const productsQuery = useQuery({
    queryKey: queryKeys.productsByIds(productIds),
    queryFn: () => fetchProductsByIds(productIds),
    enabled: hydrated && productIds.length > 0,
    // 移除某件商品會換成新的 query key；先沿用上一份資料，購物車畫面不會整個換成載入中。
    placeholderData: keepPreviousData,
  });

  const couponQuery = useQuery({
    queryKey: queryKeys.coupon(couponCode ?? ''),
    queryFn: () => fetchCoupon(couponCode ?? ''),
    enabled: hydrated && Boolean(couponCode),
    retry: false,
  });

  const products = productsQuery.data ?? [];
  // 依購物車順序對應商品；localStorage 裡已經不存在的商品直接略過。
  const lines = cart.flatMap((item) => {
    const product = products.find((candidate) => candidate.id === item.productId);
    return product ? [{ item, product, lineTotal: product.price * item.qty }] : [];
  });
  const coupon = couponCode && couponQuery.data ? couponQuery.data : null;

  return {
    hydrated,
    isLoading:
      !hydrated ||
      (productIds.length > 0 && productsQuery.isPending) ||
      (Boolean(couponCode) && couponQuery.isPending),
    error: productsQuery.error,
    lines,
    coupon,
    summary: calculateTotals(
      lines.map((line) => ({ unitPrice: line.product.price, qty: line.item.qty })),
      coupon,
    ),
    itemCount: cart.reduce((sum, item) => sum + item.qty, 0),
  };
}
