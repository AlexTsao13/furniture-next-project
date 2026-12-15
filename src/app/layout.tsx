import type { Metadata } from 'next';
import { Noto_Sans_TC, Noto_Serif_TC } from 'next/font/google';
import SiteFooter from '../components/layout/SiteFooter';
import SiteHeader from '../components/layout/SiteHeader';
import StoreHydrator from '../components/layout/StoreHydrator';
import Toaster from '../components/layout/Toaster';
import QueryProvider from '../components/providers/QueryProvider';
import './globals.css';

// 字型由 Next.js 在 build 時下載並自行提供；中文字依 unicode-range 分段，用到才下載。
// subsets 只決定要預先載入的部分（Noto TC 沒有中文 subset 可選）。
const notoSans = Noto_Sans_TC({
  weight: ['400', '500', '700', '900'],
  subsets: ['latin'],
  variable: '--font-noto-sans-tc',
  display: 'swap',
});
const notoSerif = Noto_Serif_TC({
  weight: ['700', '900'],
  subsets: ['latin'],
  variable: '--font-noto-serif-tc',
  display: 'swap',
});

export const metadata: Metadata = {
  title: { default: '木境家居 Mujing Furniture｜家具電商', template: '%s｜木境家居' },
  description: '木境家居：沙發、桌椅、床具、收納家具與燈具的家具電商網站。React / Next.js 求職作品。',
  // Vercel 部署時會自動提供 VERCEL_PROJECT_PRODUCTION_URL，社群分享圖等絕對網址由這裡推得。
  metadataBase: new URL(
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : 'http://localhost:3000',
  ),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-Hant" data-scroll-behavior="smooth" className={`${notoSans.variable} ${notoSerif.variable}`}>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-[var(--ink)] focus:px-5 focus:py-3 focus:font-bold focus:text-[var(--bg)]"
        >
          跳到主要內容
        </a>
        <QueryProvider>
          <SiteHeader />
          <main id="main" tabIndex={-1} className="min-h-[60vh] outline-none">
            {children}
          </main>
          <SiteFooter />
          <Toaster />
          <StoreHydrator />
        </QueryProvider>
      </body>
    </html>
  );
}
