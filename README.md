# 木境家居 Mujing Furniture

家具電商網站，求職作品。作者：Cao。

從商品分類、搜尋、商品詳情、購物車到訪客結帳，可以完整走完一次購物流程；金額一律由伺服器計算。

## 外觀

深綠主色（#2f4f3e）、米白底色、Noto Serif TC 標題字與 Noto Sans TC 內文（`next/font`），Hero 大圖橫幅、品牌故事、服務說明、作者區塊與共用頁首頁尾。商品照片放在 `public/images/`。支援深色模式，跟隨系統設定（`prefers-color-scheme`）自動切換；手機（375px）到桌面都能正常操作。

## 功能

- 14 件家具商品，依商品類型分類：沙發、桌子、椅子、床具、收納家具、燈具
- 首頁：大類入口與熱銷／新品精選
- 多層商品分類：大類 → 細分類 → 商品列表，含麵包屑
- 全部商品與搜尋（`/search`）：關鍵字比對商品名稱、材質與所屬分類；依價格或評分排序；搜尋與排序條件放在網址，重新整理或分享連結都會保留
- 商品詳情：選顏色（鍵盤方向鍵可切換）與數量，數量上限依庫存
- 購物車
  - 頁首迷你購物車（原生 `<dialog>`，Esc 關閉、焦點回到按鈕）
  - 購物車頁：改數量、移除、免運進度
  - 同一商品各顏色加總不能超過庫存
- 優惠碼 `MUJING10`：9 折，大小寫與前後空白不影響
- 運費：折扣後滿 NT$15,000 免運，未滿 NT$800
- 訪客結帳（`/checkout`）
  - 欄位即時檢查，錯誤訊息與欄位關聯
  - 防止重複送出
  - 伺服器重新驗證並計價後產生訂單編號，在結果頁（`/checkout/result`）顯示明細
  - 作品展示，不會實際付款
- 收藏清單（`/favourites`）
- 購物車、收藏與已套用的優惠碼存在瀏覽器，重新整理後仍保留
- 每一頁都有自己的標題；分類頁與商品頁另有描述，商品頁附分享預覽圖（Open Graph）；找不到的網址顯示 404 頁

## 技術

- Next.js 16（App Router、Route Handlers）+ React 19 + TypeScript
- Tailwind CSS 4
- 公開頁（首頁、分類頁、商品詳情）是 Server Component，在 build 時預先產生（`generateStaticParams`）；加入購物車、收藏、搜尋結果、購物車、結帳等互動部分是 Client Component
- TanStack Query v5：搜尋結果、收藏與購物車的商品資料、優惠碼查詢、送出訂單
- Zustand 5：購物車、收藏與優惠碼（localStorage 持久化，等頁面載入後才讀取，避免 hydration 不一致）
- Zod 4：結帳表單與 `POST /api/orders` 共用同一份驗證規則（`src/lib/schemas.ts`）

## API

| 方法與路徑 | 用途 |
|---|---|
| `GET /api/categories` | 取得分類樹 |
| `GET /api/products` | 商品列表。查詢參數：`categoryId`、`q`（關鍵字）、`sort`（`recommended`、`price-asc`、`price-desc`、`rating`）、`ids`（逗號分隔的商品 ID）。分類不存在或參數不合法回傳 `400` |
| `GET /api/products/[productId]` | 取得單一商品；找不到回傳 `404` |
| `GET /api/coupons/[code]` | 查詢優惠碼；無效回傳 `404` |
| `POST /api/orders` | 建立訂單。伺服器驗證欄位、商品、顏色、庫存與優惠碼，用伺服器的價格重新計算金額；成功回傳 `201`，資料不正確回傳 `400` 與中文錯誤訊息。不接受前端傳來的任何價格 |

成功回應固定為 `{ "data": ... }`，失敗為 `{ "error": "訊息" }`。資料來自 `src/lib/` 的假資料。

## 暫緩項目

- 登入與註冊
- 金流串接（結帳頁的付款方式只是選項，不會實際付款）
- 資料庫：商品、分類與優惠碼都是 `src/lib/` 的假資料。訂單不會保存，庫存也不會扣減；結果頁的訂單資料只存在當下這個分頁

規劃見 [`docs/電商作品企劃書.md`](docs/電商作品企劃書.md)。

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
4. 部署完成後會拿到一個網址，點開就是上線的網站。分享預覽圖的網域會自動使用 Vercel 提供的正式網址。

## 專案結構

```text
src/
  app/
    layout.tsx                              # 字型、metadata、頁首頁尾、Provider、提示訊息
    page.tsx                                # 首頁（Server Component）
    not-found.tsx                           # 404 頁
    products/page.tsx                       # 商品大類入口
    products/categories/[...categoryPath]/page.tsx  # 分類頁（預先產生）
    products/items/[productId]/page.tsx     # 商品詳情（預先產生）
    search/page.tsx                         # 全部商品／搜尋與排序
    favourites/page.tsx                     # 收藏
    cart/page.tsx                           # 購物車
    checkout/page.tsx                       # 結帳
    checkout/result/page.tsx                # 訂單結果
    api/
      categories/route.ts                   # GET 分類樹
      products/route.ts                     # GET 商品列表（分類、關鍵字、排序、ID）
      products/[productId]/route.ts         # GET 單一商品
      coupons/[code]/route.ts               # GET 優惠碼
      orders/route.ts                       # POST 建立訂單
  components/
    layout/      # 頁首、頁尾、訂閱表單、收藏連結、購物車按鈕、提示訊息、localStorage 讀取
    products/    # 商品卡片、收藏按鈕、加入購物車按鈕、商品頁購買區
    categories/  # 分類卡片、麵包屑
    search/      # 搜尋結果
    favourites/  # 收藏列表
    cart/        # 購物車資料 hook、品項、免運進度、金額摘要、優惠碼、購物車頁、迷你購物車
    checkout/    # 結帳表單、訂單結果
    providers/   # TanStack Query 設定
  lib/
    products.ts     # 商品假資料與查詢（只在伺服器使用）
    categories.ts   # 分類樹與路徑工具
    coupons.ts      # 優惠碼資料（只在伺服器使用）
    orders.ts       # 建立訂單：驗證與計價（只在伺服器使用）
    pricing.ts      # 計價規則（前後端共用）
    schemas.ts      # Zod 驗證規則（前後端共用）
    sort.ts         # 排序選項
    format.ts       # 價格、星等、色名
    queries.ts      # 前端 API 呼叫與 query key
    store.ts        # Zustand：購物車、收藏、優惠碼
    toast-store.ts  # Zustand：全站提示訊息
    last-order.ts   # 最近一筆訂單（sessionStorage，被封鎖時改用記憶體）
```
