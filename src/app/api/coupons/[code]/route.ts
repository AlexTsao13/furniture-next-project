import { findCoupon } from '../../../../lib/coupons';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  const coupon = findCoupon(code);

  if (!coupon) {
    return Response.json({ error: '優惠碼無效，請再確認。' }, { status: 404 });
  }

  return Response.json({ data: coupon });
}
