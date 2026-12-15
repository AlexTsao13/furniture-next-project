import { getCategoryById } from '../../../lib/categories';
import { listProducts } from '../../../lib/products';
import { productsQuerySchema } from '../../../lib/schemas';

export function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams;
  const query = productsQuerySchema.safeParse(Object.fromEntries(searchParams));

  if (!query.success) {
    return Response.json({ error: '查詢條件不正確。' }, { status: 400 });
  }

  const { categoryId, q, sort, ids } = query.data;

  if (categoryId && !getCategoryById(categoryId)) {
    return Response.json({ error: '找不到這個商品分類。' }, { status: 400 });
  }

  return Response.json({ data: listProducts({ categoryId, q, sort, ids }) });
}
