import type { Metadata } from 'next';
import { Suspense } from 'react';
import ProductGridSkeleton from '../../components/products/ProductGridSkeleton';
import SearchResults from '../../components/search/SearchResults';

export const metadata: Metadata = {
  title: '全部商品',
  description: '瀏覽木境家居所有家具，可依關鍵字搜尋並依價格或評分排序。',
};

export default function SearchPage() {
  return (
    <div className="mx-auto max-w-[1240px] px-5 py-10 sm:py-14">
      <div className="mb-7">
        <p className="mb-2 text-xs font-bold tracking-[0.2em] text-[var(--walnut)]">ALL PRODUCTS</p>
        <h1 className="m-0 text-[clamp(28px,4vw,40px)]">全部商品</h1>
      </div>
      {/* SearchResults 讀網址的查詢參數，依 Next.js 文件要包在 Suspense 裡，其餘部分才能預先產生。 */}
      <Suspense fallback={<ProductGridSkeleton />}>
        <SearchResults />
      </Suspense>
    </div>
  );
}
