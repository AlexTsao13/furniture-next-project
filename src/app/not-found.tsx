import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: '找不到這個頁面',
};

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-[640px] flex-col items-center justify-center px-5 py-16 text-center">
      <p className="m-0 text-xs font-bold tracking-[0.2em] text-[var(--walnut)]">404</p>
      <h1 className="mb-3 mt-2 text-[clamp(28px,4vw,40px)]">找不到這個頁面</h1>
      <p className="mb-7 mt-0 text-[var(--muted)]">網址可能打錯了，或這個商品已經下架。</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/" className="inline-flex min-h-12 items-center rounded-full bg-[var(--accent)] px-[26px] font-bold text-[var(--accent-ink)]">
          回首頁
        </Link>
        <Link href="/products" className="inline-flex min-h-12 items-center rounded-full border border-[var(--line)] px-[26px] font-bold text-[var(--ink)]">
          瀏覽商品分類
        </Link>
      </div>
    </div>
  );
}
