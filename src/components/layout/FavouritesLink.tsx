'use client';

import Link from 'next/link';
import { useShop, useShopHydrated } from '@/lib/store';
import { badgeClass, headerIconClass } from '@/components/layout/headerStyles';

export default function FavouritesLink() {
  const hydrated = useShopHydrated();
  const count = useShop((state) => state.favourites.length);

  return (
    <Link href="/favourites" aria-label="我的收藏" className={headerIconClass}>
      <span aria-hidden="true">♡</span>
      {hydrated && count > 0 && (
        <span aria-hidden="true" className={badgeClass}>
          {count}
        </span>
      )}
    </Link>
  );
}
