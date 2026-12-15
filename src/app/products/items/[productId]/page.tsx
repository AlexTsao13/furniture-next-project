import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import Breadcrumbs from '../../../../components/categories/Breadcrumbs';
import ProductPurchasePanel from '../../../../components/products/ProductPurchasePanel';
import { categoryHref, getCategoryTrail } from '../../../../lib/categories';
import { formatPrice, stars } from '../../../../lib/format';
import { getProductById, getProductCategoryId, PRODUCTS } from '../../../../lib/products';

type Props = { params: Promise<{ productId: string }> };

// 只產生假資料裡的 14 件商品，其他網址直接 404。
export const dynamicParams = false;

export function generateStaticParams() {
  return PRODUCTS.map((product) => ({ productId: product.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { productId } = await params;
  const product = getProductById(productId);
  if (!product) return {};

  return {
    title: product.name,
    description: product.description,
    openGraph: {
      title: product.name,
      description: product.description,
      images: [{ url: product.image }],
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { productId } = await params;
  const product = getProductById(productId);
  if (!product) notFound();

  const categoryId = getProductCategoryId(product.id);
  const trail = (categoryId && getCategoryTrail(categoryId)) || [];

  return (
    <div className="mx-auto max-w-[1240px] px-5 py-8 sm:py-12">
      <Breadcrumbs
        items={[
          { label: '商品分類', href: '/products' },
          ...trail.map((node, index) => ({ label: node.name, href: categoryHref(trail.slice(0, index + 1)) })),
          { label: product.name },
        ]}
      />

      <article className="grid overflow-hidden rounded-[22px] border border-[var(--line)] bg-[var(--surface)] md:grid-cols-2">
        <div className="relative aspect-[4/3] bg-[var(--surface2)] md:aspect-auto md:min-h-[560px]">
          <Image src={product.image} alt={product.name} fill preload sizes="(max-width: 767px) 100vw, 50vw" className="object-cover" />
        </div>

        <div className="p-6 sm:p-9 lg:p-12">
          {product.badge && (
            <span
              className={`mb-3 inline-block rounded-full px-2.5 py-1 text-xs font-bold text-white ${product.badge === '特價' ? 'bg-[var(--sale)]' : 'bg-[var(--accent)]'}`}
            >
              {product.badge}
            </span>
          )}
          <h1 className="m-0 text-[clamp(26px,3.5vw,38px)] leading-[1.35]">{product.name}</h1>
          <p className="mb-0 mt-2 text-sm tracking-[2px] text-[#d99a2b]">
            <span aria-hidden="true">{stars(product.rating)}</span>
            <span className="ml-1 tracking-normal text-[var(--muted)]">
              <span className="sr-only">評分 </span>
              {product.rating}（{product.reviews} 則評價）
            </span>
          </p>
          <p className="mb-0 mt-4 leading-[1.85] text-[var(--muted)]">{product.description}</p>

          <p className="mb-0 mt-5 text-2xl font-black">
            {formatPrice(product.price)}
            {product.originalPrice && (
              <s className="ml-2 text-base font-normal text-[var(--muted)]">
                <span className="sr-only">原價 </span>
                {formatPrice(product.originalPrice)}
              </s>
            )}
          </p>

          <ProductPurchasePanel productId={product.id} productName={product.name} colours={product.colours} stock={product.stock} />

          <section className="mt-8" aria-labelledby="specs-heading">
            <h2 id="specs-heading" className="mb-2 text-sm font-bold">
              商品規格
            </h2>
            <dl className="m-0 divide-y divide-[var(--line)] border-y border-[var(--line)] text-sm">
              <div className="flex justify-between gap-5 py-3">
                <dt className="text-[var(--muted)]">尺寸</dt>
                <dd className="m-0 text-right">{product.size}</dd>
              </div>
              <div className="flex justify-between gap-5 py-3">
                <dt className="text-[var(--muted)]">材質</dt>
                <dd className="m-0 text-right">{product.material}</dd>
              </div>
              <div className="flex justify-between gap-5 py-3">
                <dt className="text-[var(--muted)]">庫存</dt>
                <dd className="m-0 text-right">{product.stock <= 5 ? `僅剩 ${product.stock} 件` : `${product.stock} 件`}</dd>
              </div>
            </dl>
          </section>
        </div>
      </article>
    </div>
  );
}
