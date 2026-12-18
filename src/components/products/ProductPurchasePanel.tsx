'use client';

import { useState } from 'react';
import { colourName } from '@/lib/format';
import { useShop } from '@/lib/store';
import { useToast } from '@/lib/toast-store';
import FavouriteButton from '@/components/products/FavouriteButton';

export default function ProductPurchasePanel({
  productId,
  productName,
  colours,
  stock,
}: {
  productId: string;
  productName: string;
  colours: string[];
  stock: number;
}) {
  const [colour, setColour] = useState(colours[0] ?? '');
  const [qty, setQty] = useState(1);
  const addToCart = useShop((state) => state.addToCart);
  const showToast = useToast((state) => state.show);
  const soldOut = stock === 0;

  const handleAdd = () => {
    const added = addToCart(productId, colour, qty, stock);
    if (added === qty) {
      showToast(`已加入購物車：${productName}`, { href: '/cart', label: '查看購物車' });
    } else if (added > 0) {
      showToast(`庫存只剩 ${stock} 件，已加入 ${added} 件`, { href: '/cart', label: '查看購物車' });
    } else {
      showToast(`已達庫存上限（${stock} 件）`);
    }
  };

  return (
    <div className="mt-7">
      <fieldset className="m-0 border-0 p-0">
        <legend className="mb-3 p-0 text-sm font-bold">選擇顏色</legend>
        <div className="flex flex-wrap gap-2.5">
          {colours.map((item) => (
            <label key={item} className="cursor-pointer">
              {/* 原生 radio：方向鍵切換、螢幕閱讀器念出色名；外觀交給下面的色票。 */}
              <input
                type="radio"
                name={`colour-${productId}`}
                value={item}
                checked={colour === item}
                onChange={() => setColour(item)}
                aria-label={colourName(item)}
                className="peer sr-only"
              />
              <span className="grid h-10 w-10 place-items-center rounded-full border-2 border-transparent p-1 peer-checked:border-[var(--accent)] peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--ink)]">
                <span className="h-full w-full rounded-full border border-[var(--line)]" style={{ backgroundColor: item }} />
              </span>
            </label>
          ))}
        </div>
        <p className="mb-0 mt-2 text-sm text-[var(--muted)]">已選：{colourName(colour)}</p>
      </fieldset>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="inline-flex h-11 items-center rounded-full border border-[var(--line)]">
          <button
            type="button"
            onClick={() => setQty((value) => Math.max(1, value - 1))}
            disabled={qty <= 1}
            aria-label="減少數量"
            className="h-10 w-10 rounded-full disabled:cursor-not-allowed disabled:opacity-40"
          >
            −
          </button>
          <span aria-live="polite" className="min-w-7 text-center">
            <span className="sr-only">數量 </span>
            {qty}
          </span>
          <button
            type="button"
            onClick={() => setQty((value) => Math.min(stock, value + 1))}
            disabled={qty >= stock}
            aria-label="增加數量"
            className="h-10 w-10 rounded-full disabled:cursor-not-allowed disabled:opacity-40"
          >
            ＋
          </button>
        </div>
        <button
          type="button"
          onClick={handleAdd}
          disabled={soldOut}
          className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-[var(--accent)] px-6 font-bold text-[var(--accent-ink)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {soldOut ? '已售完' : '加入購物車'}
        </button>
        <FavouriteButton productId={productId} productName={productName} />
      </div>
    </div>
  );
}
