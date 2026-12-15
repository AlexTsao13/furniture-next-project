import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Breadcrumbs from '../../../../components/categories/Breadcrumbs';
import CategoryCard from '../../../../components/categories/CategoryCard';
import ProductCard from '../../../../components/products/ProductCard';
import { categoryHref, getAllCategoryPaths, getCategoryTrailByPath } from '../../../../lib/categories';
import { listProducts } from '../../../../lib/products';

type Props = { params: Promise<{ categoryPath: string[] }> };

// 只產生分類樹裡存在的路徑，其他網址直接 404。
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllCategoryPaths().map((categoryPath) => ({ categoryPath }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { categoryPath } = await params;
  const category = getCategoryTrailByPath(categoryPath)?.at(-1);
  if (!category) return {};

  const description =
    category.children.length > 0
      ? `探索${category.name}：${category.children.map((child) => child.name).join('、')}`
      : `${category.name}商品，共 ${listProducts({ categoryId: category.id }).length} 件`;

  return { title: category.name, description };
}

export default async function CategoryPage({ params }: Props) {
  const { categoryPath } = await params;
  const trail = getCategoryTrailByPath(categoryPath);
  const category = trail?.at(-1);
  if (!trail || !category) notFound();

  const isLeaf = category.children.length === 0;
  const products = isLeaf ? listProducts({ categoryId: category.id }) : [];

  return (
    <div className="mx-auto max-w-[1240px] px-5 py-10 sm:py-14">
      <Breadcrumbs
        items={[
          { label: '商品分類', href: '/products' },
          ...trail.map((node, index) => ({ label: node.name, href: categoryHref(trail.slice(0, index + 1)) })),
        ]}
      />

      <div className="mb-7 sm:mb-9">
        <p className="mb-2 text-xs font-bold tracking-[0.2em] text-[var(--walnut)]">{isLeaf ? 'PRODUCTS' : 'EXPLORE CATEGORY'}</p>
        <h1 className="m-0 text-[clamp(28px,4vw,40px)]">{category.name}</h1>
        <p className="mb-0 mt-2 text-[var(--muted)]">{isLeaf ? `共 ${products.length} 件商品` : '選擇細分類，繼續瀏覽商品。'}</p>
      </div>

      {!isLeaf ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {category.children.map((child) => (
            <CategoryCard
              key={child.id}
              href={categoryHref([...trail, child])}
              name={child.name}
              image={child.image}
              imageAlt={child.imageAlt}
            />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-[18px] border border-dashed border-[var(--line)] bg-[var(--surface)] px-5 py-16 text-center text-[var(--muted)]">
          這個分類目前沒有商品。
        </div>
      ) : (
        <section aria-labelledby="category-products-heading">
          <h2 id="category-products-heading" className="sr-only">
            {category.name}商品列表
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
