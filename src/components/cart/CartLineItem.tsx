'use client';

import Image from 'next/image';
import Link from 'next/link';
import { colourName, formatPrice } from '@/lib/format';
import { qtyInCart, useShop } from '@/lib/store';
import { useToast } from '@/lib/toast-store';
import type { CartLine } from '@/components/cart/useCartDetails';

export default function CartLineItem({ line, compact = false }: { line: CartLine; compact?: boolean }) {
  const { item, product, lineTotal } = line;
  const productQty = useShop((state) => qtyInCart(state.cart, item.productId));
  const setQty = useShop((state) => state.setQty);
  const removeFromCart = useShop((state) => state.removeFromCart);
  const showToast = useToast((state) => state.show);
  const overStock = productQty > product.stock;
  const imageSize = compact ? 64 : 76;

  const remove = () => {
    removeFromCart(item.productId, item.colour);
    showToast('已移除商品');
  };

  return (
    <li className={`grid grid-cols-[auto_1fr_auto] gap-3.5 border-b border-[var(--line)] ${compact ? 'py-3' : 'py-4'}`}>
      <Image
        src={product.image}
        alt=""
        width={imageSize}
        height={imageSize}
        className="rounded-xl object-cover"
        style={{ width: imageSize, height: imageSize }}
      />
      <div className="min-w-0">
        <Link href={`/products/items/${product.id}`} className="font-bold text-[var(--ink)] hover:underline">
          {product.name}
        </Link>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-[var(--muted)]">
          <span className="inline-flex items-center gap-1.5">
            <i aria-hidden="true" className="h-3 w-3 rounded-full border border-[var(--line)]" style={{ backgroundColor: item.colour }} />
            {colourName(item.colour)}
          </span>
          <span>{formatPrice(product.price)}</span>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-0.5 rounded-full border border-[var(--line)]">
            <button
              type="button"
              onClick={() => setQty(item.productId, item.colour, item.qty - 1)}
              aria-label={`減少 ${product.name} 數量`}
              className="h-[34px] w-[34px] rounded-full text-base"
            >
              −
            </button>
            <b className="min-w-6 text-center" aria-live="polite">
              <span className="sr-only">數量 </span>
              {item.qty}
            </b>
            <button
              type="button"
              onClick={() => setQty(item.productId, item.colour, item.qty + 1)}
              disabled={productQty >= product.stock}
              aria-label={`增加 ${product.name} 數量`}
              className="h-[34px] w-[34px] rounded-full text-base disabled:cursor-not-allowed disabled:opacity-35"
            >
              ＋
            </button>
          </span>
          <button type="button" onClick={remove} className="p-2 text-[13px] text-[var(--muted)] underline">
            移除<span className="sr-only"> {product.name}</span>
          </button>
        </div>
        {overStock && (
          <p role="alert" className="mb-0 mt-1.5 text-[13px] font-bold text-[var(--sale)]">
            庫存只剩 {product.stock} 件，請調整數量
          </p>
        )}
      </div>
      <b className={compact ? 'text-sm' : ''}>{formatPrice(lineTotal)}</b>
    </li>
  );
}
