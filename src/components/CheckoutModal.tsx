import { useState } from 'react';
import { PRODUCTS, formatPrice, FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from '../lib/products';
import { useShop } from '../lib/store';

const PAYMENTS = ['信用卡', '貨到付款', 'LINE Pay', '分期付款'];

export default function CheckoutModal({
  discount,
  onClose,
  onSuccess,
}: {
  discount: number;
  onClose: () => void;
  onSuccess: (orderNo: string, total: number, name: string, payment: string) => void;
}) {
  const { cart, clearCart } = useShop();
  const [form, setForm] = useState({ name: '', phone: '', address: '', payment: '信用卡' });
  const subtotal = cart.reduce((s, i) => {
    const p = PRODUCTS.find((x) => x.id === i.productId);
    return s + (p ? p.price * i.qty : 0);
  }, 0);
  const shipping = subtotal - discount >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const total = subtotal - discount + shipping;
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));
  const valid = form.name.trim() !== '' && /^[0-9\- ]{9,}$/.test(form.phone.trim()) && form.address.trim() !== '';
  const submit = () => {
    if (!valid) return;
    const orderNo = `MJ${Date.now().toString().slice(-8)}`;
    clearCart();
    onSuccess(orderNo, total, form.name.trim(), form.payment);
  };
  return (
    <div className="fixed inset-0 z-[80] grid place-items-center p-4" onClick={onClose}>
      <div
        className="relative max-h-[92dvh] w-full max-w-[620px] overflow-auto rounded-3xl bg-[var(--surface)] shadow-[var(--shadow)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} aria-label="關閉" className="absolute right-3.5 top-3.5 z-[3] grid h-10 w-10 place-items-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[17px]">
          ✕
        </button>
        <form
          className="mx-auto max-w-[560px] p-[30px]"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <h3 className="m-0 mb-1.5 text-2xl">結帳</h3>
          <p className="m-0 text-[var(--muted)]">填寫配送資訊，送出後我們會安排到府安裝時間。</p>
          <div className="my-4 rounded-[14px] border border-[var(--line)] px-4 py-3.5">
            {cart.map((i) => {
              const p = PRODUCTS.find((x) => x.id === i.productId);
              if (!p) return null;
              return (
                <div key={`${i.productId}-${i.colour}`} className="flex justify-between gap-3 py-1 text-sm text-[var(--muted)]">
                  <div className="flex flex-col">
                    <span>{p.name} × {i.qty}</span>
                    <span className="inline-flex items-center gap-1.5 text-xs">
                      <i
                        role="img"
                        aria-label={`所選顏色 ${i.colour}`}
                        className="h-3 w-3 rounded-full border border-[var(--line)]"
                        style={{ backgroundColor: i.colour }}
                      />
                      顏色
                    </span>
                  </div>
                  <span>{formatPrice(p.price * i.qty)}</span>
                </div>
              );
            })}
            <div className="mt-2 flex justify-between border-t border-dashed border-[var(--line)] pt-2.5 font-black">
              <span>應付總額</span>
              <span>{formatPrice(total)}</span>
            </div>
          </div>
          <div className="my-3.5">
            <label htmlFor="coName" className="mb-1.5 block text-sm font-bold">
              收件人姓名
            </label>
            <input id="coName" required value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="王小明" className="min-h-12 w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5" />
          </div>
          <div className="my-3.5">
            <label htmlFor="coPhone" className="mb-1.5 block text-sm font-bold">
              手機
            </label>
            <input id="coPhone" required inputMode="tel" value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="0912-345-678" className="min-h-12 w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5" />
          </div>
          <div className="my-3.5">
            <label htmlFor="coAddr" className="mb-1.5 block text-sm font-bold">
              配送地址
            </label>
            <input id="coAddr" required value={form.address} onChange={(e) => set('address', e.target.value)} placeholder="台北市大安區…" className="min-h-12 w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5" />
          </div>
          <div className="my-3.5">
            <label className="mb-1.5 block text-sm font-bold">付款方式</label>
            <div className="grid grid-cols-2 gap-2.5">
              {PAYMENTS.map((p) => (
                <label key={p} className="flex min-h-[52px] cursor-pointer items-center gap-2 rounded-xl border border-[var(--line)] p-3.5">
                  <input type="radio" name="pay" value={p} checked={form.payment === p} onChange={() => set('payment', p)} className="h-[19px] w-[19px] accent-[#2f4f3e]" />
                  {p}
                </label>
              ))}
            </div>
          </div>
          <button type="submit" disabled={!valid} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-[26px] font-bold text-[var(--accent-ink)] disabled:opacity-40">
            確認訂單・{formatPrice(total)}
          </button>
          {!valid && <p className="mt-2 text-center text-sm text-[var(--muted)]">請填寫完整收件資料，手機需為 9 碼以上數字。</p>}
        </form>
      </div>
    </div>
  );
}
