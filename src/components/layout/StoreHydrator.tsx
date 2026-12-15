'use client';

import { useEffect } from 'react';
import { useShop } from '../../lib/store';

/** 掛載後才從 localStorage 讀回購物車與收藏，畫面上不輸出任何東西。 */
export default function StoreHydrator() {
  useEffect(() => {
    void useShop.persist.rehydrate();
  }, []);

  return null;
}
