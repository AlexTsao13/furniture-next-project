import { getProductById, getProductCategoryId } from '../../../../lib/products';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ productId: string }> },
) {
  const { productId } = await params;
  const product = getProductById(productId);

  if (!product) {
    return Response.json({ error: '找不到這項商品。' }, { status: 404 });
  }

  return Response.json({ data: { ...product, categoryId: getProductCategoryId(productId) } });
}
