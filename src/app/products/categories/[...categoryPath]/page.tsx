import CategoryBrowser from '../../../../components/categories/CategoryBrowser';

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ categoryPath: string[] }>;
}) {
  const { categoryPath } = await params;
  return <CategoryBrowser categoryPath={categoryPath} />;
}
