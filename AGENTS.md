<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# 電商平台

## 這個專案是什麼

作品集用的電商網站，展示完整流程。我是自學的學習者，目標是前端為主，
後端與資料庫做到夠用。程式碼我要能自己解釋，所以理解比速度重要。

## 工作方式（最優先）

- 一次只做一個小功能，完成後停下來等我確認，不要連續做下一個
- 動手前先用幾句話說明做法與原因，再改程式碼
- 改完列出動了哪些檔案、各自的作用
- 我的做法有問題就直接指出，不要順著我
- 遇到「未決定」的項目，先問我，不要自己選
- Git 小步提交

## 範圍

- 第一階段：商品列表 → 商品詳情 → 購物車 → 登入與註冊 → 結帳（測試付款）
- 不做：優惠券、後台、評價、推薦。不要主動加功能。

## 技術決定

已決定：

- Next.js（React），頁面在 src/app/，元件在 src/components/
- API 用 Route Handlers（src/app/api/），風格 REST
- 登入、付款用現成服務，自己不實作；付款只用測試模式
- 目前商品假資料在 src/lib/products.ts，購物車與收藏狀態在 src/lib/store.ts

未決定（先問我）：

- 資料庫：MongoDB 或 PostgreSQL。討論資料設計時兩種並排比較
- 登入服務、付款服務
- 輸入驗證工具、列表分頁方式

## 規則

API：

- 路徑用名詞複數，用 HTTP 方法表達動作（GET /api/products）
- 回應格式固定：成功 { "data": ... }，失敗 { "error": "訊息" }
- 狀態碼要正確（200、201、400、401、404、500）
- 部分更新用 PATCH，整筆取代才用 PUT

資料存取：

- 集中在 lib/ 的函式，API 不直接寫查詢，之後換資料庫只改這一層

伺服器端安全：

- 所有輸入在伺服器端驗證，不信任前端資料
- 需要登入的 API，在伺服器端檢查登入狀態
- 價格以伺服器端資料為準，不接受前端傳來的價格

## 禁止事項

- 不放真實密碼或 API key，用環境變數
- `.env.local` 必須在 .gitignore 裡
- 不自己實作登入或付款

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
