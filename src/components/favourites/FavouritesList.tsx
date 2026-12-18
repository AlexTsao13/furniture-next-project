'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { fetchProductsByIds, queryKeys } from '@/lib/queries';
import { useShop, useShopHydrated } from '@/lib/store';
import ProductCard from '@/components/products/ProductCard';
import ProductGridSkeleton from '@/components/products/ProductGridSkeleton';

export default function FavouritesList() {
  const hydrated = useShopHydrated();
  const favourites = useShop((state) => state.favourites);

  const productsQuery = useQuery({
    queryKey: queryKeys.productsByIds(favourites),
    queryFn: () => fetchProductsByIds(favourites),
    enabled: hydrated && favourites.length > 0,
    // 取消收藏時先沿用上一份資料再過濾，不會閃出載入中的格子。
    placeholderData: keepPreviousData,
  });

  if (!hydrated) return <ProductGridSkeleton count={4} />;

  const empty = (
    <div className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-8 text-center">
      <p className="m-0 text-lg font-bold">還沒有收藏的商品</p>
      <Link href="/search" className="mt-3 inline-block font-bold text-[var(--accent)] underline underline-offset-4">
        去逛逛
      </Link>
    </div>
  );

  if (favourites.length === 0) return empty;

  if (productsQuery.isPending) return <ProductGridSkeleton count={Math.min(favourites.length, 8)} />;

  if (productsQuery.isError) {
    return (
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
    );
  }

  // API 只回傳存在的商品，localStorage 裡已經不存在的 ID 自然不會顯示；這裡再依收藏清單過濾一次，取消收藏時立即消失。
  const products = productsQuery.data.filter((product) => favourites.includes(product.id));
  if (products.length === 0) return empty;

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
