import Link from 'next/link';
import { CATEGORY_TREE } from '@/lib/categories';
import NewsletterForm from '@/components/layout/NewsletterForm';

const footerLink = 'block text-sm leading-[1.9] text-[var(--muted)] hover:text-[var(--ink)]';

export default function SiteFooter() {
  return (
    <footer className="mt-[72px] border-t border-[var(--line)] bg-[var(--surface)]">
      <div className="mx-auto grid max-w-[1240px] gap-7 px-5 py-11 md:grid-cols-[1.4fr_1fr_1fr_1.4fr]">
        <div>
          <div className="whitespace-nowrap font-serif text-[22px] font-black tracking-[0.14em]">
            木境家居
            <small className="block font-sans text-[9px] font-bold tracking-[0.42em] text-[var(--muted)]">MUJING HOME</small>
          </div>
          <p className="mt-3 text-sm leading-[1.9] text-[var(--muted)]">用實木與天然織物，陪你把家住成喜歡的樣子。</p>
        </div>
        <nav aria-labelledby="footer-shop-heading">
          <h2 id="footer-shop-heading" className="m-0 mb-3 font-sans text-[15px]">
            購物
          </h2>
          <Link href="/search" className={footerLink}>
            全部商品
          </Link>
          {CATEGORY_TREE.map((category) => (
            <Link key={category.id} href={`/products/categories/${category.slug}`} className={footerLink}>
              {category.name}
            </Link>
          ))}
        </nav>
        <div>
          <h2 className="m-0 mb-3 font-sans text-[15px]">服務</h2>
          <span className="block text-sm leading-[1.9] text-[var(--muted)]">配送與安裝</span>
          <span className="block text-sm leading-[1.9] text-[var(--muted)]">保固說明</span>
          <span className="block text-sm leading-[1.9] text-[var(--muted)]">退換貨</span>
          <span className="block text-sm leading-[1.9] text-[var(--muted)]">常見問題</span>
        </div>
        <div>
          <h2 className="m-0 mb-3 font-sans text-[15px]">訂閱新品消息</h2>
          <p className="text-sm leading-[1.9] text-[var(--muted)]">新品上市與會員優惠，每月一封，不打擾。</p>
          <NewsletterForm />
        </div>
      </div>
      <div className="mx-auto flex max-w-[1240px] flex-wrap justify-between gap-3 border-t border-[var(--line)] px-5 py-4 pb-[26px] text-[13px] text-[var(--muted)]">
        <span>© 2026 木境家居 MUJING HOME</span>
        <span>作品展示網站・商品與價格為示範資料</span>
      </div>
    </footer>
  );
}
