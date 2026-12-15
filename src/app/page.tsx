import Image from 'next/image';
import Link from 'next/link';
import CategoryCard from '../components/categories/CategoryCard';
import ProductCard from '../components/products/ProductCard';
import { CATEGORY_TREE } from '../lib/categories';
import { getFeaturedProducts } from '../lib/products';

const SERVICES = [
  {
    title: '配送到府安裝',
    text: '全台配送，滿 NT$15,000 免運。大型家具由專人搬運、組裝並帶走包裝材。',
    icon: (
      <>
        <path d="M3 7h11v10H3zM14 10h4l3 3v4h-7z" />
        <circle cx="7" cy="19" r="1.8" />
        <circle cx="17" cy="19" r="1.8" />
      </>
    ),
  },
  {
    title: '五年結構保固',
    text: '實木框架與五金結構保固五年，布套與皮面另有一年保固，維修有專人到府。',
    icon: (
      <>
        <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" />
        <path d="M9 12l2 2 4-4" />
      </>
    ),
  },
  {
    title: '30 天安心退換',
    text: '收到後 30 天內不合適可退換，我們安排到府回收，不用自己搬去寄送。',
    icon: (
      <>
        <path d="M4 9a8 8 0 1 1-1 6" />
        <path d="M3 4v5h5" />
      </>
    ),
  },
];

const SKILLS = ['React', 'Next.js', 'TypeScript', 'JavaScript', 'Tailwind CSS', 'RWD'];
const WORKS = ['家具電商網站（本站）', '股票討論論壇（Stock Forum）', '天氣查詢網站', '待辦事項管理（To-do List）'];
const FEATURES = [
  '多層商品分類・搜尋與排序',
  '商品詳情・顏色與數量選擇',
  '購物車・優惠碼・免運門檻',
  '伺服器計價的結帳流程・收藏清單',
];

// Server Component：商品與分類在 build 時就寫進 HTML，互動只交給卡片上的按鈕。
export default function Home() {
  const featured = getFeaturedProducts();

  return (
    <div>
      <section className="hero relative flex min-h-[min(78vh,640px)] items-end overflow-hidden rounded-b-[28px]">
        <Image
          src="/images/hero.jpg"
          alt="日式北歐風客廳，木質家具與自然光"
          fill
          preload
          sizes="100vw"
          className="object-cover"
        />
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
        <section className="pt-[52px]" aria-labelledby="home-categories-heading">
          <div className="mb-6">
            <p className="mb-2 text-xs font-bold tracking-[0.2em] text-[var(--walnut)]">SHOP BY CATEGORY</p>
            <h2 id="home-categories-heading" className="m-0 text-[clamp(24px,3.4vw,34px)]">
              依商品類型探索
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {CATEGORY_TREE.map((category) => (
              <CategoryCard
                key={category.id}
                href={`/products/categories/${category.slug}`}
                name={category.name}
                image={category.image}
                imageAlt={category.imageAlt}
                description={category.children.map((child) => child.name).join('・')}
                headingLevel="h3"
              />
            ))}
          </div>
        </section>

        <section className="pt-16" aria-labelledby="home-featured-heading">
          <div className="mb-6">
            <p className="mb-2 text-xs font-bold tracking-[0.2em] text-[var(--walnut)]">BEST SELLERS &amp; NEW</p>
            <h2 id="home-featured-heading" className="m-0 text-[clamp(24px,3.4vw,34px)]">
              熱銷與新品
            </h2>
          </div>
          {/* 精選固定 5 件，大螢幕排成一列 */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-5">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          <div className="mt-7 text-center">
            <Link
              href="/search"
              className="inline-flex min-h-12 items-center rounded-full border border-[var(--line)] px-[26px] font-bold text-[var(--ink)] hover:bg-[var(--surface2)]"
            >
              查看全部商品 →
            </Link>
          </div>
        </section>

        <section className="mt-16 grid items-center gap-9 md:grid-cols-[1.05fr_1fr]">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl">
            <Image
              src="/images/story.jpg"
              alt="明亮客廳中的淺色 L 型布沙發"
              fill
              sizes="(max-width: 767px) 100vw, 620px"
              className="object-cover"
            />
          </div>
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
            <Link href="/search" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--accent)] px-[26px] font-bold text-[var(--accent-ink)]">
              挑一件回家
            </Link>
          </div>
        </section>

        <section className="mb-2 mt-14 grid gap-4 md:grid-cols-3" aria-label="購物保障">
          {SERVICES.map((service) => (
            <div key={service.title} className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-6">
              <div className="mb-3.5 grid h-[46px] w-[46px] place-items-center rounded-[14px] bg-[var(--surface2)]">
                <svg aria-hidden="true" className="h-6 w-6 fill-none stroke-[var(--accent)]" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                  {service.icon}
                </svg>
              </div>
              <h3 className="m-0 mb-2 text-[17px]">{service.title}</h3>
              <p className="m-0 text-sm leading-[1.7] text-[var(--muted)]">{service.text}</p>
            </div>
          ))}
        </section>

        <section className="mt-16 rounded-3xl bg-[var(--accent)] p-9 text-[var(--accent-ink)]" id="author" aria-labelledby="author-heading">
          <h2 id="author-heading" className="m-0 mb-1.5 text-[clamp(22px,3vw,30px)]">
            關於作者・Cao
          </h2>
          <p className="mb-[18px] max-w-[760px] leading-[1.8] opacity-[0.92]">
            前端工程師，專注 React 與 Next.js。這個家具電商網站是我的作品之一，從商品瀏覽、購物車到結帳流程，完整實作電商核心功能，並針對手機與桌面做響應式設計。
          </p>
          <div className="grid gap-6 md:grid-cols-3">
            <div>
              <h3 className="m-0 mb-2.5 font-sans text-sm tracking-[0.18em] opacity-85">技術</h3>
              {SKILLS.map((skill) => (
                <span key={skill} className="mb-2 mr-1.5 inline-block rounded-full border border-current px-[13px] py-1 text-sm font-bold">
                  {skill}
                </span>
              ))}
            </div>
            <div>
              <h3 className="m-0 mb-2.5 font-sans text-sm tracking-[0.18em] opacity-85">作品</h3>
              <ul className="m-0 list-disc pl-[18px] leading-[1.95] opacity-95">
                {WORKS.map((work) => (
                  <li key={work}>{work}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="m-0 mb-2.5 font-sans text-sm tracking-[0.18em] opacity-85">本站功能</h3>
              <ul className="m-0 list-disc pl-[18px] leading-[1.95] opacity-95">
                {FEATURES.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
