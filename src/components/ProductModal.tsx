import { useState } from 'react';
import { Product, formatPrice, stars } from '../lib/products';
import { useShop } from '../lib/store';

export default function ProductModal({
  product,
  onClose,
  onAdded,
}: {
  product: Product;
  onClose: () => void;
  onAdded: (name: string) => void;
}) {
  const [colour, setColour] = useState(product.colours[0]);
  const [qty, setQty] = useState(1);
  const { addToCart, favourites, toggleFavourite } = useShop();
  const fav = favourites.includes(product.id);
  return (
    <div className="fixed inset-0 z-[80] grid place-items-center p-4" onClick={onClose}>
      <div
        className="relative max-h-[92dvh] w-full max-w-[880px] overflow-auto rounded-3xl bg-[var(--surface)] shadow-[var(--shadow)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} aria-label="關閉" className="absolute right-3.5 top-3.5 z-[3] grid h-10 w-10 place-items-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[17px]">
          ✕
        </button>
        <div className="grid md:grid-cols-2">
          <div className="overflow-hidden">
            <img src={product.image} alt={product.name} className="aspect-[4/3] min-h-0 w-full object-cover md:h-full md:min-h-[340px]" />
          </div>
          <div className="p-[30px]">
            <span className="text-xs font-bold tracking-[0.14em] text-[var(--walnut)]">{product.category}</span>
            <h3 className="my-1.5 text-[27px]">{product.name}</h3>
            <span className="text-[13px] tracking-[2px] text-[#d99a2b]">
              {stars(product.rating)}
              <span className="ml-1 tracking-normal text-[var(--muted)]">
                {product.rating}（{product.reviews} 則評價）
              </span>
            </span>
            <p className="mt-2 leading-[1.8] text-[var(--muted)]">{product.description}</p>
            <div className="mt-2 text-[26px] font-black">
              {formatPrice(product.price)}
              {product.originalPrice && <s className="ml-1.5 text-sm font-normal text-[var(--muted)]">{formatPrice(product.originalPrice)}</s>}
            </div>
            <div className="mt-4 text-sm font-bold">選擇顏色</div>
            <div className="my-2 mb-[18px] flex gap-2.5">
              {product.colours.map((c) => (
                <button
                  key={c}
                  onClick={() => setColour(c)}
                  aria-label={`顏色 ${c}`}
                  className={`h-[38px] w-[38px] rounded-full border-2 bg-transparent p-[3px] ${colour === c ? 'border-[var(--accent)]' : 'border-transparent'}`}
                >
                  <i className="block h-full w-full rounded-full border border-[var(--line)]" style={{ background: c }} />
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="mt-0 inline-flex items-center gap-0.5 rounded-full border border-[var(--line)]">
                <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="減少數量" className="h-[34px] w-[34px] bg-transparent text-base">
                  −
                </button>
                <b className="min-w-6 text-center">{qty}</b>
                <button onClick={() => setQty(Math.min(product.stock, qty + 1))} aria-label="增加數量" className="h-[34px] w-[34px] bg-transparent text-base">
                  ＋
                </button>
              </span>
              <button
                onClick={() => {
                  addToCart(product.id, colour, qty);
                  onAdded(product.name);
                  onClose();
                }}
                className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-[26px] font-bold text-[var(--accent-ink)]"
              >
                加入購物車
              </button>
              <button onClick={() => toggleFavourite(product.id)} aria-label="收藏" className={`grid h-[42px] w-[42px] place-items-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-lg ${fav ? 'text-[var(--sale)]' : ''}`}>
                {fav ? '♥' : '♡'}
              </button>
            </div>
            <div className="mt-[18px] grid gap-[7px] border-t border-[var(--line)] pt-3.5 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-[var(--muted)]">尺寸</span>
                <b>{product.size}</b>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[var(--muted)]">材質</span>
                <b>{product.material}</b>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[var(--muted)]">庫存</span>
                <b>{product.stock <= 5 ? `僅剩 ${product.stock} 件` : `${product.stock} 件`}</b>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[var(--muted)]">配送</span>
                <b>下單後 7–14 天到府安裝</b>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[var(--muted)]">保固</span>
                <b>結構 5 年</b>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
