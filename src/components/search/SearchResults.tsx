'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import Form from 'next/form';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { fetchProducts, queryKeys } from '@/lib/queries';
import { DEFAULT_SORT, PRODUCT_SORTS, SORT_LABELS, type ProductSort } from '@/lib/sort';
import ProductCard from '@/components/products/ProductCard';
import ProductGridSkeleton from '@/components/products/ProductGridSkeleton';

const isProductSort = (value: string | null): value is ProductSort =>
  PRODUCT_SORTS.includes(value as ProductSort);

export default function SearchResults() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const q = searchParams.get('q')?.trim() ?? '';
  const sortParam = searchParams.get('sort');
  // 網址上的排序值不合法時改用預設排序，不把不合法的值送給 API。
  const sort = isProductSort(sortParam) ? sortParam : DEFAULT_SORT;

  const productsQuery = useQuery({
    queryKey: queryKeys.products({ q, sort }),
    queryFn: () => fetchProducts({ q, sort }),
    placeholderData: keepPreviousData,
  });

  const changeSort = (nextSort: ProductSort) => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (nextSort !== DEFAULT_SORT) params.set('sort', nextSort);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  const products = productsQuery.data ?? [];

  return (
    <>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <Form action="/search" key={q} className="flex w-full max-w-[460px] gap-2" role="search">
          <label htmlFor="search-q" className="sr-only">
            搜尋商品
          </label>
          <input
            id="search-q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="搜尋商品名稱、材質或類型"
            className="min-h-[44px] flex-1 rounded-full border border-[var(--line)] bg-[var(--surface)] px-4 text-[var(--ink)]"
          />
          {sort !== DEFAULT_SORT && <input type="hidden" name="sort" value={sort} />}
          <button type="submit" className="min-h-[44px] rounded-full bg-[var(--ink)] px-5 font-bold text-[var(--bg)]">
            搜尋
          </button>
        </Form>
        <div className="flex items-center gap-2">
          <label htmlFor="search-sort" className="text-sm font-bold text-[var(--muted)]">
            排序
          </label>
          <select
            id="search-sort"
            value={sort}
            onChange={(event) => changeSort(event.target.value as ProductSort)}
            className="min-h-[44px] rounded-full border border-[var(--line)] bg-[var(--surface)] px-4 text-[var(--ink)]"
          >
            {PRODUCT_SORTS.map((option) => (
              <option key={option} value={option}>
                {SORT_LABELS[option]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {productsQuery.isPending ? (
        <ProductGridSkeleton />
      ) : productsQuery.isError ? (
        <div role="alert" className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-6">
          <p className="m-0 font-bold">{productsQuery.error.message}</p>
          <button
            type="button"
            onClick={() => productsQuery.refetch()}
            className="mt-3 min-h-[44px] rounded-full bg-[var(--ink)] px-5 font-bold text-[var(--bg)]"
          >
            重新載入
          </button>
        </div>
      ) : (
        <>
          <p className="mb-4 mt-0 text-sm text-[var(--muted)]" aria-live="polite">
            {q ? `「${q}」的搜尋結果・共 ${products.length} 件` : `全部商品・共 ${products.length} 件`}
          </p>
          {products.length === 0 ? (
            <div className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-8 text-center">
              <p className="m-0 text-lg font-bold">找不到符合的商品</p>
              <Link href="/search" className="mt-3 inline-block font-bold text-[var(--accent)] underline underline-offset-4">
                查看全部商品
              </Link>
            </div>
          ) : (
            <div className={`grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4 ${productsQuery.isPlaceholderData ? 'opacity-60' : ''}`}>
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
}
