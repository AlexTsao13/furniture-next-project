import ProductDetails from '../../../../components/products/ProductDetails';

export default async function ProductPage({
  params,
}: {
  params: Promise<{ productId: string }>;
}) {
  const { productId } = await params;
  return <ProductDetails productId={productId} />;
}
