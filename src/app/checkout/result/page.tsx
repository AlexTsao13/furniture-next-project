import type { Metadata } from 'next';
import OrderResult from '../../../components/checkout/OrderResult';

export const metadata: Metadata = {
  title: '訂單成立',
};

export default function CheckoutResultPage() {
  return (
    <div className="mx-auto max-w-[1240px] px-5 py-10 sm:py-14">
      <OrderResult />
    </div>
  );
}
