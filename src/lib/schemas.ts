// 結帳表單與 API 共用的格式驗證。需要讀伺服器資料的檢查（商品、顏色、庫存、優惠碼）在 orders.ts。
import { z } from 'zod';
import { PRODUCT_SORTS } from '@/lib/sort';

export const PAYMENT_METHODS = ['信用卡', '貨到付款', 'LINE Pay', '分期付款'] as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const checkoutFormSchema = z.object({
  name: z.string({ error: '請填寫收件人姓名' }).trim().min(1, '請填寫收件人姓名'),
  phone: z
    .string({ error: '手機需為 09 開頭的 10 碼數字' })
    .overwrite((value) => value.replace(/[\s-]/g, ''))
    .regex(/^09\d{8}$/, '手機需為 09 開頭的 10 碼數字'),
  address: z.string({ error: '請填寫配送地址' }).trim().min(1, '請填寫配送地址'),
  paymentMethod: z.enum(PAYMENT_METHODS, { error: '請選擇付款方式' }),
});

export type CheckoutFormValues = z.input<typeof checkoutFormSchema>;

export const orderItemSchema = z.object(
  {
    productId: z.string({ error: '商品資料不正確' }).min(1, '商品資料不正確'),
    colour: z.string({ error: '請選擇商品顏色' }).min(1, '請選擇商品顏色'),
    qty: z.number({ error: '數量需為正整數' }).int('數量需為正整數').positive('數量需為正整數'),
  },
  { error: '商品資料不正確' },
);

// 預設的 z.object 會丟掉沒定義的欄位，前端夾帶的 price、total 不會進到訂單。
export const createOrderSchema = checkoutFormSchema.extend({
  items: z.array(orderItemSchema, { error: '購物車是空的' }).min(1, '購物車是空的'),
  couponCode: z.string().trim().optional(),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;

export const productsQuerySchema = z.object({
  categoryId: z.string().optional(),
  q: z.string().trim().optional(),
  sort: z.enum(PRODUCT_SORTS).optional(),
  ids: z
    .string()
    .transform((value) =>
      value
        .split(',')
        .map((id) => id.trim())
        .filter(Boolean),
    )
    .optional(),
});
