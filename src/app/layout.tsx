import type { Metadata } from 'next';
import QueryProvider from '../components/providers/QueryProvider';
import './globals.css';

export const metadata: Metadata = {
  title: '木境家居 Mujing Furniture｜家具電商',
  description: '木境家居：客廳、餐廳、臥室、書房與燈飾家具電商網站。React / Next.js 求職作品。',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-Hant">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;700;900&family=Noto+Serif+TC:wght@700;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
