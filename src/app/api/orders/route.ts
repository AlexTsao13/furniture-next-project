import { createOrder } from '../../../lib/orders';
import { createOrderSchema } from '../../../lib/schemas';

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: '請求格式錯誤。' }, { status: 400 });
  }
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return Response.json({ error: '請求格式錯誤。' }, { status: 400 });
  }

  try {
    // 未定義的欄位（例如前端夾帶的 price、total）會在這裡被丟掉。
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: parsed.error.issues[0]?.message ?? '訂單資料不正確。' }, { status: 400 });
    }

    const result = createOrder(parsed.data);
    if (!result.ok) {
      return Response.json({ error: result.error }, { status: 400 });
    }

    return Response.json({ data: result.order }, { status: 201 });
  } catch {
    return Response.json({ error: '系統忙碌中，請稍後再試。' }, { status: 500 });
  }
}
