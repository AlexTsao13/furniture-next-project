'use client';

import { useShop } from '../../lib/store';
import { useToast } from '../../lib/toast-store';

export default function AddToCartButton({
  productId,
  productName,
  defaultColour,
  stock,
}: {
  productId: string;
  productName: string;
  defaultColour: string;
  stock: number;
}) {
  const addToCart = useShop((state) => state.addToCart);
  const showToast = useToast((state) => state.show);

  const handleClick = () => {
    const added = addToCart(productId, defaultColour, 1, stock);
    if (added > 0) {
      showToast(`已加入購物車：${productName}`, { href: '/cart', label: '查看購物車' });
    } else {
      showToast(`已達庫存上限（${stock} 件）`);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="min-h-[42px] w-full rounded-full bg-[var(--ink)] py-2.5 font-bold text-[var(--bg)] active:scale-[0.96]"
    >
      加入購物車
    </button>
  );
}
