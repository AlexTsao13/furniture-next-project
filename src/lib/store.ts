import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  productId: string;
  colour: string;
  qty: number;
}

interface ShopState {
  cart: CartItem[];
  favourites: string[];
  addToCart: (productId: string, colour: string, qty?: number) => void;
  removeFromCart: (productId: string, colour: string) => void;
  setQty: (productId: string, colour: string, qty: number) => void;
  clearCart: () => void;
  toggleFavourite: (productId: string) => void;
}

export const useShop = create<ShopState>()(
  persist(
    (set) => ({
      cart: [],
      favourites: [],
      addToCart: (productId, colour, qty = 1) =>
        set((s) => {
          const found = s.cart.find((i) => i.productId === productId && i.colour === colour);
          if (found) {
            return { cart: s.cart.map((i) => (i === found ? { ...i, qty: i.qty + qty } : i)) };
          }
          return { cart: [...s.cart, { productId, colour, qty }] };
        }),
      removeFromCart: (productId, colour) =>
        set((s) => ({ cart: s.cart.filter((i) => !(i.productId === productId && i.colour === colour)) })),
      setQty: (productId, colour, qty) =>
        set((s) => ({
          cart: qty <= 0
            ? s.cart.filter((i) => !(i.productId === productId && i.colour === colour))
            : s.cart.map((i) => (i.productId === productId && i.colour === colour ? { ...i, qty } : i)),
        })),
      clearCart: () => set({ cart: [] }),
      toggleFavourite: (productId) =>
        set((s) => ({
          favourites: s.favourites.includes(productId)
            ? s.favourites.filter((id) => id !== productId)
            : [...s.favourites, productId],
        })),
    }),
    { name: 'mujing-cart' }
  )
);
