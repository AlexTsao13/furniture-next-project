export interface Coupon {
  code: string;
  label: string;
  /** 折扣百分比，10 代表 9 折 */
  percentOff: number;
}

export const COUPONS: Coupon[] = [{ code: 'MUJING10', label: '9 折', percentOff: 10 }];

/** 不分大小寫、忽略前後空白，所以「 mujing10 」也會找到 MUJING10。 */
export function findCoupon(code: string): Coupon | undefined {
  const normalized = code.trim().toUpperCase();
  return COUPONS.find((coupon) => coupon.code === normalized);
}
