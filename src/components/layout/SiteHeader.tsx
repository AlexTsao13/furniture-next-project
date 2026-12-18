import Form from 'next/form';
import Link from 'next/link';
import { CATEGORY_TREE } from '@/lib/categories';
import CartButton from '@/components/layout/CartButton';
import FavouritesLink from '@/components/layout/FavouritesLink';
import { headerIconClass } from '@/components/layout/headerStyles';

const NAV_ITEMS = [
  ...CATEGORY_TREE.map((category) => ({ href: `/products/categories/${category.slug}`, label: category.name })),
  { href: '/search', label: '全部商品' },
];

export default function SiteHeader() {
  return (
    <>
      <div className="bg-[var(--accent)] px-4 py-2 text-center text-[13px] font-medium tracking-[0.04em] text-[var(--accent-ink)]">
        滿 NT$15,000 免運費・全台配送到府安裝・優惠碼 MUJING10 結帳再享 9 折
      </div>

      <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--bg)_88%,transparent)] backdrop-blur-[14px]">
        <div className="mx-auto flex h-16 w-full items-center gap-[18px] px-[clamp(16px,3vw,72px)]">
          <Link href="/" className="whitespace-nowrap font-serif text-[22px] font-black tracking-[0.14em] text-[var(--ink)]">
            木境家居
            <small className="block font-sans text-[9px] font-bold tracking-[0.42em] text-[var(--muted)]">MUJING HOME</small>
          </Link>

          <nav className="ml-2 hidden gap-1 lg:flex" aria-label="商品分類">
            {NAV_ITEMS.map((item) => (
              <Link key={item.href} href={item.href} className="min-h-10 whitespace-nowrap rounded-full px-3 py-2.5 font-medium text-[var(--ink)] hover:bg-[var(--surface2)]">
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1.5">
            <Form action="/search" role="search" className="hidden md:block">
              <input
                name="q"
                type="search"
                aria-label="搜尋商品"
                placeholder="搜尋沙發、實木、餐桌…"
                className="min-h-[42px] w-[220px] rounded-full border border-[var(--line)] bg-[var(--surface)] px-4 text-[var(--ink)]"
              />
            </Form>
            <Link href="/search" aria-label="搜尋商品" className={`${headerIconClass} md:hidden`}>
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="1.8" strokeLinecap="round">
                <circle cx="11" cy="11" r="6.5" />
                <path d="M16 16l4.5 4.5" />
              </svg>
            </Link>
            <FavouritesLink />
            <CartButton />
          </div>
        </div>

        <nav className="border-t border-[var(--line)] lg:hidden" aria-label="商品分類（行動版）">
          <ul className="m-0 flex list-none gap-1 overflow-x-auto px-[clamp(16px,3vw,72px)] py-1.5 [scrollbar-width:none]">
            {NAV_ITEMS.map((item) => (
              <li key={item.href} className="shrink-0">
                <Link href={item.href} className="inline-flex min-h-10 items-center whitespace-nowrap rounded-full px-3 text-sm font-medium text-[var(--ink)] hover:bg-[var(--surface2)]">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>
    </>
  );
}
