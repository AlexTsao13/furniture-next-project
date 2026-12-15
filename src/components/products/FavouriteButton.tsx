'use client';

import { useShop } from '../../lib/store';

export default function FavouriteButton({ productId, productName }: { productId: string; productName: string }) {
  const isFavourite = useShop((state) => state.favourites.includes(productId));
  const toggleFavourite = useShop((state) => state.toggleFavourite);

  return (
    <button
      type="button"
      onClick={() => toggleFavourite(productId)}
      aria-pressed={isFavourite}
      aria-label={isFavourite ? `取消收藏 ${productName}` : `收藏 ${productName}`}
      className={`grid h-[38px] w-[38px] place-items-center rounded-full bg-white/90 text-[17px] ${isFavourite ? 'text-[var(--sale)]' : 'text-[var(--muted)]'}`}
    >
      <span aria-hidden="true">{isFavourite ? '♥' : '♡'}</span>
    </button>
  );
}
