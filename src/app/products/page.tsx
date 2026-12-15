import type { Metadata } from 'next';
import CategoryCard from '../../components/categories/CategoryCard';
import { CATEGORY_TREE } from '../../lib/categories';

export const metadata: Metadata = {
  title: '商品分類',
  description: '依商品類型探索木境家居：沙發、桌子、椅子、床具、收納家具與燈具。',
};

export default function ProductsPage() {
  return (
    <div className="mx-auto max-w-[1240px] px-5 py-10 sm:py-14">
      <div className="mb-7 sm:mb-9">
        <p className="mb-2 text-xs font-bold tracking-[0.2em] text-[var(--walnut)]">SHOP BY CATEGORY</p>
        <h1 className="m-0 text-[clamp(28px,4vw,40px)]">依商品類型探索</h1>
        <p className="mb-0 mt-2 text-[var(--muted)]">先選擇家具類型，再瀏覽細分類與商品。</p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
        {CATEGORY_TREE.map((category) => (
          <CategoryCard
            key={category.id}
            href={`/products/categories/${category.slug}`}
            name={category.name}
            image={category.image}
            imageAlt={category.imageAlt}
            description={category.children.map((child) => child.name).join('・')}
          />
        ))}
      </div>
    </div>
  );
}
