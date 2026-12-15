# 審查留下的待處理項目

整體審查（2026-12-13）判定為輕微、這次沒有修的項目。一行一項，修好就刪掉。

- 購物車裡已下架（找不到）的商品不會顯示也不會送出，但仍算進頁首徽章與「購物車（N 件）」，畫面上也移除不掉（`CartButton.tsx`、`useCartDetails.ts` 的 `itemCount`）。
- 迷你購物車與結帳頁在商品資料載入失敗時沒有顯示錯誤，會看起來像空購物車（`MiniCartDialog.tsx`、`CheckoutForm.tsx`）。
- `POST /api/orders` 收到 `"couponCode": null` 時回傳 Zod 的英文預設訊息（前端不會送 null）。
- 深色模式下，未收藏的愛心圖示在白色圓底上對比不足（約 2.07:1）（`FavouriteButton.tsx`）。
- `/checkout/result` 找不到訂單時，頁面標題仍是「訂單成立」。
- 購物車數量在 1 時按「−」會直接移除品項，沒有「已移除商品」提示。
- `/search`、`/favourites` 從 h1 直接跳到商品卡的 h3，缺一層 h2（分類頁已補 sr-only h2）。
- 迷你購物車的「前往結帳」不會因超過庫存而停用（購物車頁會；送出時伺服器仍會擋下）。
- `src/lib/products.ts` 的 `getProductsByCategoryId` 與 `src/lib/categories.ts` 的 `getCategoryByPath` 已經沒有人使用。
