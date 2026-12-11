'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { PRODUCTS, CATEGORIES, Product, formatPrice } from '../lib/products';
import { useShop } from '../lib/store';
import ProductCard from '../components/ProductCard';
import ProductModal from '../components/ProductModal';
import CartDrawer from '../components/CartDrawer';
import CheckoutModal from '../components/CheckoutModal';

type SortKey = 'rec' | 'low' | 'high' | 'rate';

export default function Home() {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('全部');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortKey>('rec');
  const [showFavOnly, setShowFavOnly] = useState(false);
  const [selected, setSelected] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutDiscount, setCheckoutDiscount] = useState(0);
  const [order, setOrder] = useState<{ no: string; total: number; name: string; payment: string } | null>(null);
  const [toast, setToast] = useState('');
  const [email, setEmail] = useState('');
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { cart, favourites } = useShop();
  const cartCount = cart.reduce((n, i) => n + i.qty, 0);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 2400);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelected(null);
        setCheckoutOpen(false);
        setCartOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const goShop = () => {
    setCartOpen(false);
    document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
  };
  const pickCategory = (c: (typeof CATEGORIES)[number]) => {
    setCategory(c);
    setShowFavOnly(false);
    document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
  };

  const filtered = useMemo(() => {
    let list = PRODUCTS.filter((p) => {
      if (showFavOnly && !favourites.includes(p.id)) return false;
      if (category !== '全部' && p.category !== category) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        if ((p.name + p.category + p.material).toLowerCase().indexOf(q) < 0) return false;
      }
      return true;
    });
    if (sort === 'low') list = [...list].sort((a, b) => a.price - b.price);
    if (sort === 'high') list = [...list].sort((a, b) => b.price - a.price);
    if (sort === 'rate') list = [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [category, query, sort, showFavOnly, favourites]);

  const resultNote = showFavOnly
    ? `我的收藏・共 ${filtered.length} 件`
    : `${category === '全部' ? '全部商品' : category}・共 ${filtered.length} 件`;

  return (
    <main className="min-h-screen">
      <div className="bg-[var(--accent)] px-4 py-2 text-center text-[13px] font-medium tracking-[0.04em] text-[var(--accent-ink)]">
        滿 NT$15,000 免運費・全台配送到府安裝・優惠碼 MUJING10 結帳再享 9 折
      </div>

      <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--bg)_88%,transparent)] backdrop-blur-[14px]">
        <div className="mx-auto flex h-16 w-full items-center gap-[18px] px-[clamp(20px,3vw,72px)]">
          <div className="whitespace-nowrap font-serif text-[22px] font-black tracking-[0.14em]">
            木境家居
            <small className="block font-sans text-[9px] font-bold tracking-[0.42em] text-[var(--muted)]">MUJING HOME</small>
          </div>
          <nav className="ml-2 hidden gap-1 md:flex" aria-label="商品分類">
            {CATEGORIES.slice(1).map((c) => (
              <button key={c} onClick={() => pickCategory(c)} className={`min-h-10 rounded-full px-3 py-2.5 font-medium ${category === c ? 'bg-[var(--surface2)]' : 'bg-transparent hover:bg-[var(--surface2)]'}`}>
                {c}
              </button>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1.5">
            <button
              onClick={() => {
                setShowFavOnly(!showFavOnly);
                document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
              }}
              aria-label="只看收藏"
              className="relative grid h-[42px] w-[42px] place-items-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-lg"
            >
              {showFavOnly ? '♥' : '♡'}
              {favourites.length > 0 && (
                <span className="absolute -right-1 -top-1 grid h-[19px] min-w-[19px] place-items-center rounded-full bg-[var(--sale)] px-1 text-[11px] font-bold text-white">
                  {favourites.length}
                </span>
              )}
            </button>
            <button onClick={() => setCartOpen(true)} aria-label="開啟購物車" className="relative grid h-[42px] w-[42px] place-items-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-lg">
              🛒
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 grid h-[19px] min-w-[19px] place-items-center rounded-full bg-[var(--sale)] px-1 text-[11px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <section className="hero relative flex min-h-[min(78vh,640px)] items-end overflow-hidden rounded-b-[28px]">
        <img src="/images/hero.jpg" alt="日式北歐風客廳，木質家具與自然光" className="absolute inset-0 h-full w-full object-cover" />
        <div className="relative z-[2] w-full max-w-[680px] px-5 pb-11 pt-14 text-white">
          <div className="text-xs font-bold tracking-[0.34em] opacity-90">2026 秋冬新品上市</div>
          <h1 className="my-3.5 text-[clamp(34px,6vw,58px)] font-black leading-[1.16]">
            把日子，
            <br />
            過成喜歡的樣子
          </h1>
          <p className="mb-6 text-base leading-[1.7] opacity-[0.94]">嚴選實木與天然織物，從沙發、餐桌到床架，一件一件陪你把家慢慢住成自己的模樣。</p>
          <Link href="/products" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-[26px] font-bold text-[#1d1b18] no-underline">
            依分類逛逛 →
          </Link>
          <div className="mt-[30px] flex flex-wrap gap-[26px]">
            <div>
              <b className="block text-xl">12,000+</b>
              <span className="text-xs opacity-85">家庭的選擇</span>
            </div>
            <div>
              <b className="block text-xl">5 年</b>
              <span className="text-xs opacity-85">結構保固</span>
            </div>
            <div>
              <b className="block text-xl">30 天</b>
              <span className="text-xs opacity-85">安心退換</span>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1240px] px-5">
        <section className="pb-2 pt-[52px]" id="shop">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="m-0 text-[clamp(24px,3.4vw,34px)]">全部商品</h2>
              <p className="mb-0 mt-1.5 text-[var(--muted)]">依空間分類、搜尋關鍵字，或用價格與評分排序。</p>
            </div>
          </div>
          <div className="mb-[18px] flex flex-wrap items-center gap-2.5">
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button key={c} onClick={() => pickCategory(c)} className={`min-h-10 rounded-full border border-[var(--line)] px-[18px] py-2 font-medium ${category === c && !showFavOnly ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]' : 'bg-[var(--surface)]'}`}>
                  {c}
                </button>
              ))}
            </div>
            <label className="flex min-h-11 min-w-[200px] flex-1 items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-4">
              🔍
              <input value={query} onChange={(e) => setQuery(e.target.value)} type="search" placeholder="搜尋沙發、實木、餐桌…" aria-label="搜尋商品" className="min-h-[42px] min-w-0 flex-1 border-0 bg-transparent outline-none" />
            </label>
            <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} aria-label="排序方式" className="min-h-11 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3.5">
              <option value="rec">推薦排序</option>
              <option value="low">價格：低到高</option>
              <option value="high">價格：高到低</option>
              <option value="rate">評分最高</option>
            </select>
          </div>
          <p className="mb-4 text-sm text-[var(--muted)]">{resultNote}</p>
          {filtered.length === 0 ? (
            <div className="rounded-[18px] border border-dashed border-[var(--line)] bg-[var(--surface)] px-5 py-16 text-center text-[var(--muted)]">
              <b className="mb-1.5 block text-lg text-[var(--ink)]">找不到符合的商品</b>
              換個關鍵字，或清除篩選看看其他家具。
              <br />
              <br />
              <button
                onClick={() => {
                  setQuery('');
                  setCategory('全部');
                  setShowFavOnly(false);
                }}
                className="inline-flex min-h-12 items-center rounded-full border border-[var(--line)] bg-transparent px-[26px] font-bold text-[var(--ink)]"
              >
                清除篩選
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(258px,1fr))] sm:gap-5">
              {filtered.map((p) => (
                <ProductCard key={p.id} product={p} onView={setSelected} onAdded={(name) => showToast(`已加入購物車：${name}`)} />
              ))}
            </div>
          )}
        </section>

        <section className="mt-16 grid items-center gap-9 md:grid-cols-[1.05fr_1fr]">
          <img src="/images/story.jpg" alt="明亮客廳中的淺色 L 型布沙發" className="aspect-[4/3] w-full rounded-3xl object-cover" />
          <div>
            <h2 className="m-0 mb-3.5 text-[clamp(24px,3.4vw,34px)] leading-[1.35]">
              少一點裝飾，
              <br />
              多一點生活
            </h2>
            <p className="mb-3.5 leading-[1.85] text-[var(--muted)]">
              木境相信，好的家具不需要搶眼。我們用北美橡木、胡桃木與天然亞麻，做出線條乾淨、經得起日常使用的設計——早上的一杯咖啡、週末的一場電影，都能在這裡好好發生。
            </p>
            <p className="mb-3.5 leading-[1.85] text-[var(--muted)]">每一件家具出廠前都經過結構與表面檢驗，配送到府後由專人安裝定位，你只需要決定它放在哪裡。</p>
            <a href="#shop" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--accent)] px-[26px] font-bold text-[var(--accent-ink)]">
              挑一件回家
            </a>
          </div>
        </section>

        <section className="mb-2 mt-14 grid gap-4 md:grid-cols-3">
          <div className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-6">
            <div className="mb-3.5 grid h-[46px] w-[46px] place-items-center rounded-[14px] bg-[var(--surface2)]">
              <svg className="h-6 w-6 fill-none stroke-[var(--accent)]" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                <path d="M3 7h11v10H3zM14 10h4l3 3v4h-7z" />
                <circle cx="7" cy="19" r="1.8" />
                <circle cx="17" cy="19" r="1.8" />
              </svg>
            </div>
            <h3 className="m-0 mb-2 text-[17px]">配送到府安裝</h3>
            <p className="m-0 text-sm leading-[1.7] text-[var(--muted)]">全台配送，滿 NT$15,000 免運。大型家具由專人搬運、組裝並帶走包裝材。</p>
          </div>
          <div className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-6">
            <div className="mb-3.5 grid h-[46px] w-[46px] place-items-center rounded-[14px] bg-[var(--surface2)]">
              <svg className="h-6 w-6 fill-none stroke-[var(--accent)]" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" />
                <path d="M9 12l2 2 4-4" />
              </svg>
            </div>
            <h3 className="m-0 mb-2 text-[17px]">五年結構保固</h3>
            <p className="m-0 text-sm leading-[1.7] text-[var(--muted)]">實木框架與五金結構保固五年，布套與皮面另有一年保固，維修有專人到府。</p>
          </div>
          <div className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-6">
            <div className="mb-3.5 grid h-[46px] w-[46px] place-items-center rounded-[14px] bg-[var(--surface2)]">
              <svg className="h-6 w-6 fill-none stroke-[var(--accent)]" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                <path d="M4 9a8 8 0 1 1-1 6" />
                <path d="M3 4v5h5" />
              </svg>
            </div>
            <h3 className="m-0 mb-2 text-[17px]">30 天安心退換</h3>
            <p className="m-0 text-sm leading-[1.7] text-[var(--muted)]">收到後 30 天內不合適可退換，我們安排到府回收，不用自己搬去寄送。</p>
          </div>
        </section>

        <section className="mt-16 rounded-3xl bg-[var(--accent)] p-9 text-[var(--accent-ink)]" id="author">
          <h2 className="m-0 mb-1.5 text-[clamp(22px,3vw,30px)]">關於作者・Cao</h2>
          <p className="mb-[18px] max-w-[760px] leading-[1.8] opacity-[0.92]">
            前端工程師，專注 React 與 Next.js。這個家具電商網站是我的作品之一，從商品瀏覽、購物車到結帳流程，完整實作電商核心功能，並針對手機與桌面做響應式設計。
          </p>
          <div className="grid gap-6 md:grid-cols-3">
            <div>
              <h4 className="m-0 mb-2.5 text-sm tracking-[0.18em] opacity-85">技術</h4>
              {['React', 'Next.js', 'JavaScript', 'HTML / CSS', 'RWD'].map((s) => (
                <span key={s} className="mb-2 mr-1.5 inline-block rounded-full border border-current px-[13px] py-1 text-sm font-bold">
                  {s}
                </span>
              ))}
            </div>
            <div>
              <h4 className="m-0 mb-2.5 text-sm tracking-[0.18em] opacity-85">作品</h4>
              <ul className="m-0 list-disc pl-[18px] leading-[1.95] opacity-95">
                <li>家具電商網站（本站）</li>
                <li>論壇網站</li>
                <li>天氣網站</li>
              </ul>
            </div>
            <div>
              <h4 className="m-0 mb-2.5 text-sm tracking-[0.18em] opacity-85">本站功能</h4>
              <ul className="m-0 list-disc pl-[18px] leading-[1.95] opacity-95">
                <li>分類篩選・關鍵字搜尋・排序</li>
                <li>商品詳情・顏色與數量選擇</li>
                <li>購物車・優惠碼・免運門檻</li>
                <li>結帳流程・收藏清單</li>
              </ul>
            </div>
          </div>
        </section>
      </div>

      <footer className="mt-[72px] border-t border-[var(--line)] bg-[var(--surface)]">
        <div className="mx-auto grid max-w-[1240px] gap-7 px-5 py-11 md:grid-cols-[1.4fr_1fr_1fr_1.4fr]">
          <div>
            <div className="whitespace-nowrap font-serif text-[22px] font-black tracking-[0.14em]">
              木境家居
              <small className="block font-sans text-[9px] font-bold tracking-[0.42em] text-[var(--muted)]">MUJING HOME</small>
            </div>
            <p className="mt-3 text-sm leading-[1.9] text-[var(--muted)]">用實木與天然織物，陪你把家住成喜歡的樣子。</p>
          </div>
          <div>
            <h4 className="m-0 mb-3 text-[15px]">購物</h4>
            <a href="#shop" onClick={() => pickCategory('全部')} className="block text-sm leading-[1.9] text-[var(--muted)] no-underline">
              全部商品
            </a>
            <a href="#shop" onClick={() => pickCategory('客廳')} className="block text-sm leading-[1.9] text-[var(--muted)] no-underline">
              客廳
            </a>
            <a href="#shop" onClick={() => pickCategory('臥室')} className="block text-sm leading-[1.9] text-[var(--muted)] no-underline">
              臥室
            </a>
            <a href="#shop" onClick={() => pickCategory('書房')} className="block text-sm leading-[1.9] text-[var(--muted)] no-underline">
              書房
            </a>
          </div>
          <div>
            <h4 className="m-0 mb-3 text-[15px]">服務</h4>
            <span className="block text-sm leading-[1.9] text-[var(--muted)]">配送與安裝</span>
            <span className="block text-sm leading-[1.9] text-[var(--muted)]">保固說明</span>
            <span className="block text-sm leading-[1.9] text-[var(--muted)]">退換貨</span>
            <span className="block text-sm leading-[1.9] text-[var(--muted)]">常見問題</span>
          </div>
          <div>
            <h4 className="m-0 mb-3 text-[15px]">訂閱新品消息</h4>
            <p className="text-sm leading-[1.9] text-[var(--muted)]">新品上市與會員優惠，每月一封，不打擾。</p>
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                showToast('訂閱成功，新品消息會寄到你的信箱');
                setEmail('');
              }}
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="你的 Email"
                aria-label="Email"
                className="min-h-11 min-w-0 flex-1 rounded-full border border-[var(--line)] bg-[var(--bg)] px-4"
              />
              <button type="submit" className="inline-flex min-h-12 items-center rounded-full bg-[var(--accent)] px-[26px] font-bold text-[var(--accent-ink)]">
                訂閱
              </button>
            </form>
          </div>
        </div>
        <div className="mx-auto flex max-w-[1240px] flex-wrap justify-between gap-3 border-t border-[var(--line)] px-5 py-4 pb-[26px] text-[13px] text-[var(--muted)]">
          <span>© 2026 木境家居 MUJING HOME</span>
          <span>作品展示網站・商品與價格為示範資料</span>
        </div>
      </footer>

      {selected && <ProductModal product={selected} onClose={() => setSelected(null)} onAdded={(name) => showToast(`已加入購物車：${name}`)} />}
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} onCheckout={(d) => { setCheckoutDiscount(d); setCartOpen(false); setCheckoutOpen(true); }} onToast={showToast} onBrowse={goShop} />
      {checkoutOpen && (
        <CheckoutModal
          discount={checkoutDiscount}
          onClose={() => setCheckoutOpen(false)}
          onSuccess={(no, total, name, payment) => {
            setCheckoutOpen(false);
            setOrder({ no, total, name, payment });
          }}
        />
      )}
      {order && (
        <div className="fixed inset-0 z-[80] grid place-items-center bg-[rgba(15,14,12,.52)] p-4">
          <div className="w-full max-w-[560px] rounded-3xl bg-[var(--surface)] px-[30px] py-12 text-center shadow-[var(--shadow)]">
            <div className="mx-auto mb-[18px] grid h-[72px] w-[72px] place-items-center rounded-full bg-[var(--accent)] text-[34px] text-[var(--accent-ink)]">✓</div>
            <h3 className="m-0 font-serif text-[26px]">訂單成立，謝謝你 {order.name}</h3>
            <p className="mt-3 leading-[1.8] text-[var(--muted)]">
              訂單編號 <b className="text-[var(--ink)]">{order.no}</b>・付款方式：{order.payment}
              <br />
              應付金額 <b className="text-[var(--ink)]">{formatPrice(order.total)}</b>
              <br />
              我們將在 1–2 個工作天內與你聯繫，確認配送與安裝時間。
            </p>
            <button onClick={() => setOrder(null)} className="mt-4 inline-flex min-h-12 items-center rounded-full bg-[var(--accent)] px-[26px] font-bold text-[var(--accent-ink)]">
              繼續逛逛
            </button>
          </div>
        </div>
      )}
      <div
        className={`fixed bottom-6 left-1/2 z-[100] max-w-[92vw] -translate-x-1/2 rounded-full bg-[var(--ink)] px-[22px] py-[13px] text-center font-bold text-[var(--bg)] shadow-[var(--shadow)] transition-transform ${toast ? 'translate-y-0' : 'translate-y-20'}`}
        style={{ transform: toast ? 'translate(-50%, 0)' : 'translate(-50%, 80px)' }}
      >
        {toast}
      </div>
    </main>
  );
}
