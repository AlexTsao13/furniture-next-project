import type { Metadata } from 'next';
import CheckoutForm from '../../components/checkout/CheckoutForm';

export const metadata: Metadata = {
  title: '結帳',
};

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-[1240px] px-5 py-10 sm:py-14">
      <div className="mb-7">
        <p className="mb-2 text-xs font-bold tracking-[0.2em] text-[var(--walnut)]">CHECKOUT</p>
        <h1 className="m-0 text-[clamp(28px,4vw,40px)]">結帳</h1>
        <p className="mb-0 mt-2 text-[var(--muted)]">訪客結帳，不需要註冊會員。作品展示，不會實際付款。</p>
      </div>
      <CheckoutForm />
    </div>
  );
}
