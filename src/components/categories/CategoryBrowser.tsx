'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { CategoryNode } from '../../lib/categories';
import type { Product } from '../../lib/products';

interface ApiResult<T> {
  data?: T;
  error?: string;
}

function findCategoryTrail(tree: CategoryNode[], path: string[]): CategoryNode[] | undefined {
  const trail: CategoryNode[] = [];
  let nodes = tree;

  for (const slug of path) {
    const category = nodes.find((node) => node.slug === slug);
    if (!category) return undefined;
    trail.push(category);
    nodes = category.children;
  }

  return trail;
}

export default function CategoryBrowser({ categoryPath }: { categoryPath: string[] }) {
  const [trail, setTrail] = useState<CategoryNode[] | undefined>();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadCategory() {
      setLoading(true);
      setError('');

      try {
        const categoryResponse = await fetch('/api/categories', { signal: controller.signal });
        const categoryResult: ApiResult<CategoryNode[]> = await categoryResponse.json();
        if (!categoryResponse.ok || !categoryResult.data) {
          throw new Error(categoryResult.error ?? '分類資料載入失敗，請稍後再試。');
        }

        const categoryTrail = findCategoryTrail(categoryResult.data, categoryPath);
        setTrail(categoryTrail);
        setProducts([]);

        const currentCategory = categoryTrail?.at(-1);
        if (!currentCategory || currentCategory.children.length > 0) return;

        const productResponse = await fetch(
          `/api/products?categoryId=${encodeURIComponent(currentCategory.id)}`,
          { signal: controller.signal },
        );
        const productResult: ApiResult<Product[]> = await productResponse.json();
        if (!productResponse.ok || !productResult.data) {
          throw new Error(productResult.error ?? '商品載入失敗，請稍後再試。');
        }
        setProducts(productResult.data);
      } catch (cause) {
        if (!controller.signal.aborted) {
          setError(cause instanceof Error ? cause.message : '資料載入失敗，請稍後再試。');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadCategory();
    return () => controller.abort();
  }, [categoryPath]);

  const currentCategory = trail?.at(-1);
  const isLeaf = Boolean(currentCategory && currentCategory.children.length === 0);

  return (
    <>
      <header className="border-b border-[var(--line)] bg-[var(--surface)]">
        <div className="mx-auto flex h-16 w-full items-center justify-between px-[clamp(20px,3vw,72px)]">
          <Link href="/" className="font-serif text-xl font-black tracking-[0.12em] text-[var(--ink)] no-underline">木境家居</Link>
          <Link href="/products" className="text-sm font-bold text-[var(--muted)] no-underline hover:text-[var(--ink)]">所有商品分類</Link>
        </div>
      </header>

      <main className="mx-auto min-h-screen max-w-[1240px] px-5 py-10 sm:py-14">
        <nav aria-label="麵包屑" className="mb-7 flex flex-wrap items-center gap-2 text-sm text-[var(--muted)]">
          <Link href="/products" className="text-[var(--muted)] no-underline hover:text-[var(--ink)]">商品分類</Link>
          {trail?.map((category, index) => (
            <span key={category.id} className="contents">
              <span aria-hidden="true">/</span>
              {index === trail.length - 1 ? (
                <span aria-current="page" className="text-[var(--ink)]">{category.name}</span>
              ) : (
                <Link
                  href={`/products/categories/${trail.slice(0, index + 1).map((item) => item.slug).join('/')}`}
                  className="text-[var(--muted)] no-underline hover:text-[var(--ink)]"
                >
                  {category.name}
                </Link>
              )}
            </span>
          ))}
        </nav>

        {loading ? (
          <p role="status" className="py-16 text-center text-[var(--muted)]">正在載入分類…</p>
        ) : error ? (
          <div role="alert" className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] px-5 py-12 text-center">
            <p className="mb-5 text-[var(--muted)]">{error}</p>
            <Link href="/products" className="font-bold text-[var(--ink)]">回到商品分類</Link>
          </div>
        ) : !currentCategory ? (
          <div className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] px-5 py-12 text-center">
            <h1 className="m-0 text-2xl">找不到這個分類</h1>
            <Link href="/products" className="mt-4 inline-block font-bold text-[var(--ink)]">回到商品分類</Link>
          </div>
        ) : (
          <>
            <div className="mb-7 sm:mb-9">
              <p className="mb-2 text-xs font-bold tracking-[0.2em] text-[var(--walnut)]">{isLeaf ? 'PRODUCTS' : 'EXPLORE CATEGORY'}</p>
              <h1 className="m-0 text-[clamp(28px,4vw,40px)]">{currentCategory.name}</h1>
              <p className="mb-0 mt-2 text-[var(--muted)]">
                {isLeaf ? `共 ${products.length} 件商品` : '選擇細分類，繼續瀏覽商品。'}
              </p>
            </div>

            {isLeaf ? (
              products.length === 0 ? (
                <div className="rounded-[18px] border border-dashed border-[var(--line)] bg-[var(--surface)] px-5 py-16 text-center text-[var(--muted)]">
                  這個分類目前沒有商品。
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(258px,1fr))] sm:gap-5">
                  {products.map((product) => (
                    <Link key={product.id} href={`/products/items/${product.id}`} className="group overflow-hidden rounded-[18px] border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] no-underline transition-transform hover:-translate-y-1">
                      <div className="relative aspect-[4/3] bg-[var(--surface2)]">
                        <Image src={product.image} alt={product.name} fill sizes="(max-width: 639px) 50vw, (max-width: 1023px) 50vw, 400px" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                      </div>
                      <div className="p-4 sm:p-5">
                        <h2 className="m-0 text-base sm:text-lg">{product.name}</h2>
                        <p className="mb-0 mt-2 font-bold">NT${product.price.toLocaleString('zh-Hant-TW')}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
                {currentCategory.children.map((category) => (
                  <Link
                    key={category.id}
                    href={`/products/categories/${[...categoryPath, category.slug].join('/')}`}
                    className="group overflow-hidden rounded-[18px] border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] no-underline transition-transform hover:-translate-y-1"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-[var(--surface2)]">
                      {category.image && <Image src={category.image} alt={category.imageAlt ?? category.name} fill sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 400px" className="object-cover transition-transform duration-500 group-hover:scale-105" />}
                    </div>
                    <div className="flex items-center justify-between p-5">
                      <h2 className="m-0 text-xl">{category.name}</h2>
                      <span aria-hidden="true" className="text-lg transition-transform group-hover:translate-x-1">→</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </>
  );
}
