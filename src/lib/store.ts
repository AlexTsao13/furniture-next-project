import { useSyncExternalStore } from 'react';
import { create } from 'zustand';
import { persist, type PersistStorage } from 'zustand/middleware';

export interface CartItem {
  productId: string;
  colour: string;
  qty: number;
}

interface ShopState {
  cart: CartItem[];
  favourites: string[];
  /** 已套用的優惠碼；金額仍由伺服器依優惠碼重新計算 */
  couponCode: string | null;
  /** 回傳實際加入的數量：同一商品所有顏色加總不會超過庫存 */
  addToCart: (productId: string, colour: string, qty: number, stock: number) => number;
  removeFromCart: (productId: string, colour: string) => void;
  setQty: (productId: string, colour: string, qty: number) => void;
  /** 清空購物車，同時清掉優惠碼 */
  clearCart: () => void;
  toggleFavourite: (productId: string) => void;
  setCouponCode: (code: string | null) => void;
}

const isSameLine = (item: CartItem, productId: string, colour: string) =>
  item.productId === productId && item.colour === colour;

type PersistedShop = Pick<ShopState, 'cart' | 'favourites' | 'couponCode'>;

// 瀏覽器封鎖網站資料時，連讀取 localStorage 都會丟錯；資料損壞時 JSON.parse 會丟錯。
// 兩種情況都當作沒有存檔，購物車改成只存在這次瀏覽的記憶體裡，網站照常運作。
const safeLocalStorage: PersistStorage<PersistedShop> = {
  getItem: (name) => {
    try {
      const raw = window.localStorage.getItem(name);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      window.localStorage.setItem(name, JSON.stringify(value));
    } catch {
      // 寫不進去就只保留在記憶體。
    }
  },
  removeItem: (name) => {
    try {
      window.localStorage.removeItem(name);
    } catch {
      // 同上。
    }
  },
};

const isCartItem = (value: unknown): value is CartItem => {
  const item = value as CartItem;
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof item.productId === 'string' &&
    typeof item.colour === 'string' &&
    Number.isInteger(item.qty) &&
    item.qty > 0
  );
};

/** 讀回的資料來自使用者的瀏覽器，可能是舊版或被改過：逐欄檢查，不合格的部分丟掉。 */
function sanitizePersisted(persisted: unknown): Partial<PersistedShop> {
  if (typeof persisted !== 'object' || persisted === null) return {};
  const data = persisted as Record<string, unknown>;
  return {
    cart: Array.isArray(data.cart) ? data.cart.filter(isCartItem) : [],
    favourites: Array.isArray(data.favourites)
      ? data.favourites.filter((id): id is string => typeof id === 'string')
      : [],
    couponCode: typeof data.couponCode === 'string' ? data.couponCode : null,
  };
}

/** 同一商品所有顏色在購物車裡的數量加總，庫存上限以這個數字判斷。 */
export const qtyInCart = (cart: CartItem[], productId: string) =>
  cart.filter((item) => item.productId === productId).reduce((sum, item) => sum + item.qty, 0);

export const useShop = create<ShopState>()(
  persist(
    (set, get) => ({
      cart: [],
      favourites: [],
      couponCode: null,
      addToCart: (productId, colour, qty, stock) => {
        const added = Math.max(0, Math.min(qty, stock - qtyInCart(get().cart, productId)));
        if (added === 0) return 0;

        set((s) => {
          const found = s.cart.find((item) => isSameLine(item, productId, colour));
          if (found) {
            return { cart: s.cart.map((item) => (item === found ? { ...item, qty: item.qty + added } : item)) };
          }
          return { cart: [...s.cart, { productId, colour, qty: added }] };
        });
        return added;
      },
      removeFromCart: (productId, colour) =>
        set((s) => ({ cart: s.cart.filter((item) => !isSameLine(item, productId, colour)) })),
      setQty: (productId, colour, qty) =>
        set((s) => ({
          cart:
            qty <= 0
              ? s.cart.filter((item) => !isSameLine(item, productId, colour))
              : s.cart.map((item) => (isSameLine(item, productId, colour) ? { ...item, qty } : item)),
        })),
      clearCart: () => set({ cart: [], couponCode: null }),
      toggleFavourite: (productId) =>
        set((s) => ({
          favourites: s.favourites.includes(productId)
            ? s.favourites.filter((id) => id !== productId)
            : [...s.favourites, productId],
        })),
      setCouponCode: (code) => set({ couponCode: code }),
    }),
    {
      // 名稱維持不變，舊版存下的購物車才讀得到；舊資料沒有 couponCode 時沿用預設值 null。
      name: 'mujing-cart',
      storage: safeLocalStorage,
      partialize: (state) => ({ cart: state.cart, favourites: state.favourites, couponCode: state.couponCode }),
      merge: (persisted, current) => ({ ...current, ...sanitizePersisted(persisted) }),
      // 伺服器與瀏覽器第一次畫面都用空的狀態，等 StoreHydrator 掛載後才讀 localStorage，避免 hydration 不一致。
      skipHydration: true,
    },
  ),
);

const subscribeHydration = (onChange: () => void) => useShop.persist.onFinishHydration(onChange);
const getHydrated = () => useShop.persist.hasHydrated();
const getServerHydrated = () => false;

/** localStorage 的購物車資料是否已經讀進來 */
export function useShopHydrated(): boolean {
  return useSyncExternalStore(subscribeHydration, getHydrated, getServerHydrated);
}
