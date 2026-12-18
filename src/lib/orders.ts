// 建立訂單：只在伺服器使用。格式已由 createOrderSchema 驗證，這裡檢查需要讀資料的部分並重新計價。
import { findCoupon } from '@/lib/coupons';
import { colourName } from '@/lib/format';
import { calculateTotals } from '@/lib/pricing';
import { getProductById, type Product } from '@/lib/products';
import type { CreateOrderInput, PaymentMethod } from '@/lib/schemas';

export interface OrderLine {
  productId: string;
  name: string;
  colour: string;
  colourName: string;
  qty: number;
  unitPrice: number;
  lineTotal: number;
}

export interface Order {
  orderId: string;
  lines: OrderLine[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  couponCode: string | null;
  paymentMethod: PaymentMethod;
  recipientName: string;
  /** ISO 8601 */
  createdAt: string;
}

export type CreateOrderResult = { ok: true; order: Order } | { ok: false; error: string };

/** 例如 MJ20261212A1B2C3；日期用台灣時間。 */
function createOrderId(now: Date): string {
  const date = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Taipei',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
    .format(now)
    .replaceAll('-', '');
  return `MJ${date}${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
}

export function createOrder(input: CreateOrderInput): CreateOrderResult {
  const products = new Map<string, Product>();

  for (const item of input.items) {
    const product = getProductById(item.productId);
    if (!product) return { ok: false, error: `找不到商品：${item.productId}` };
    if (!product.colours.includes(item.colour)) return { ok: false, error: `「${product.name}」沒有這個顏色` };
    products.set(product.id, product);
  }

  // 庫存以「同一商品各顏色加總」計算，和購物車頁的規則一致。
  for (const product of products.values()) {
    const qty = input.items
      .filter((item) => item.productId === product.id)
      .reduce((sum, item) => sum + item.qty, 0);
    if (qty > product.stock) return { ok: false, error: `「${product.name}」庫存只剩 ${product.stock} 件` };
  }

  const coupon = input.couponCode ? findCoupon(input.couponCode) : undefined;
  if (input.couponCode && !coupon) return { ok: false, error: '優惠碼無效，請再確認。' };

  // 單價一律取伺服器的商品資料，不使用前端送來的任何金額。
  const lines: OrderLine[] = input.items.map((item) => {
    const product = products.get(item.productId)!;
    return {
      productId: product.id,
      name: product.name,
      colour: item.colour,
      colourName: colourName(item.colour),
      qty: item.qty,
      unitPrice: product.price,
      lineTotal: product.price * item.qty,
    };
  });
  const totals = calculateTotals(lines, coupon ?? null);
  const now = new Date();

  return {
    ok: true,
    order: {
      orderId: createOrderId(now),
      lines,
      subtotal: totals.subtotal,
      discount: totals.discount,
      shipping: totals.shipping,
      total: totals.total,
      couponCode: coupon?.code ?? null,
      paymentMethod: input.paymentMethod,
      recipientName: input.name,
      createdAt: now.toISOString(),
    },
  };
}
