import Image from 'next/image';
import Link from 'next/link';
import { CATEGORY_TREE } from '../../lib/categories';

export default function ProductsPage() {
  return (
    <>
      <header className="border-b border-[var(--line)] bg-[var(--surface)]">
        <div className="mx-auto flex h-16 w-full items-center justify-between px-[clamp(20px,3vw,72px)]">
          <Link href="/" className="font-serif text-xl font-black tracking-[0.12em] text-[var(--ink)] no-underline">
            木境家居
          </Link>
          <Link href="/" className="text-sm font-bold text-[var(--muted)] no-underline hover:text-[var(--ink)]">
            回首頁
          </Link>
        </div>
      </header>

      <main className="mx-auto min-h-screen max-w-[1240px] px-5 py-10 sm:py-14">
        <div className="mb-7 sm:mb-9">
          <p className="mb-2 text-xs font-bold tracking-[0.2em] text-[var(--walnut)]">SHOP BY CATEGORY</p>
          <h1 className="m-0 text-[clamp(28px,4vw,40px)]">依商品類型探索</h1>
          <p className="mb-0 mt-2 text-[var(--muted)]">先選擇家具類型，再瀏覽細分類與商品。</p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {CATEGORY_TREE.map((category) => (
            <Link
              key={category.id}
              href={`/products/categories/${category.slug}`}
              className="group overflow-hidden rounded-[18px] border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] no-underline transition-transform hover:-translate-y-1"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[var(--surface2)]">
                {category.image && (
                  <Image
                    src={category.image}
                    alt={category.imageAlt ?? category.name}
                    fill
                    sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 400px"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                )}
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="m-0 text-xl">{category.name}</h2>
                  <span aria-hidden="true" className="text-lg transition-transform group-hover:translate-x-1">→</span>
                </div>
                <p className="mb-0 mt-2 text-sm leading-[1.7] text-[var(--muted)]">
                  {category.children.map((child) => child.name).join('・')}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </>
  );
}
