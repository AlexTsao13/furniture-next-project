# 木境家居 Mujing Furniture

家具電商網站，求職作品。作者：Cao。

## 外觀

外觀與 HTML 展示版「木境家居」完全對齊：深綠主色（#2f4f3e）、米白底色、Noto Serif TC 標題字、Hero 大圖橫幅、品牌故事、服務說明、作者區塊與頁尾，商品照片與 HTML 版相同（`public/images/`，含 Hero 與故事照片）。商品名稱、價格、分類、材質與庫存皆與 HTML 展示版一致。

## 功能

- 14 件家具商品，分客廳／餐廳／臥室／書房／燈飾五類
- 分類篩選、關鍵字搜尋、價格與評價排序
- 商品詳情：顏色、數量選擇
- 購物車抽屜：改數量、移除、顯示小計
- 優惠碼 `MUJING10`：9 折
- 滿 NT$15,000 免運，未滿運費 NT$800（與 HTML 展示版一致）
- 完整結帳表單與訂單成立畫面（含訂單編號）
- 收藏清單（♥）
- 關於作者區塊：React / Next.js 技能與三個作品

## 技術

- Next.js 14（App Router）+ React 18 + TypeScript
- Tailwind CSS
- Zustand（購物車與收藏狀態，localStorage 持久化）

## 如何在本機執行

```bash
npm install
npm run dev
```

打開 http://localhost:3000 即可看到網站。

## 如何打包（正式版）

```bash
npm run build
npm run start
```

## 如何部署到 Vercel

1. 把這個專案推到 GitHub。
2. 到 [vercel.com](https://vercel.com) 用 GitHub 登入，點 New Project，選這個 repo。
3. 不用改任何設定，直接 Deploy。
4. 部署完成後會拿到一個網址，點開就是上線的網站。

## 專案結構

```
app/
  layout.tsx      # 網站標題、字體與全域樣式
  page.tsx        # 首頁：篩選、搜尋、排序、商品列表、作者區塊
  globals.css     # Tailwind 樣式
components/
  ProductCard.tsx    # 商品卡片
  ProductModal.tsx   # 商品詳情彈窗
  CartDrawer.tsx     # 購物車抽屜（含優惠碼與運費計算）
  CheckoutModal.tsx  # 結帳表單
lib/
  products.ts  # 14 件商品資料、價格、運費與優惠碼規則
  store.ts     # Zustand 購物車與收藏狀態
```
