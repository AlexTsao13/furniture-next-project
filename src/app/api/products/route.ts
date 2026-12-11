import { getCategoryById } from '../../../lib/categories';
import { getProductsByCategoryId, PRODUCTS } from '../../../lib/products';

export function GET(request: Request) {
  const categoryId = new URL(request.url).searchParams.get('categoryId');

  if (categoryId && !getCategoryById(categoryId)) {
    return Response.json({ error: '找不到這個商品分類。' }, { status: 400 });
  }

  const products = categoryId ? getProductsByCategoryId(categoryId) : PRODUCTS;
  return Response.json({ data: products });
}
