import type { Metadata } from 'next';
import CartView from '../../components/cart/CartView';

export const metadata: Metadata = {
  title: '購物車',
};

export default function CartPage() {
  return (
    <div className="mx-auto max-w-[1240px] px-5 py-10 sm:py-14">
      <div className="mb-7">
        <p className="mb-2 text-xs font-bold tracking-[0.2em] text-[var(--walnut)]">CART</p>
        <h1 className="m-0 text-[clamp(28px,4vw,40px)]">購物車</h1>
      </div>
      <CartView />
    </div>
  );
}
