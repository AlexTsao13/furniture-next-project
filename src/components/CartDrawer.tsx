import { useState } from 'react';
import { PRODUCTS, formatPrice, FREE_SHIPPING_THRESHOLD, SHIPPING_FEE, DISCOUNT_CODE } from '../lib/products';
import { useShop } from '../lib/store';

export default function CartDrawer({
  open,
  onClose,
  onCheckout,
  onToast,
  onBrowse,
}: {
  open: boolean;
  onClose: () => void;
  onCheckout: (discount: number) => void;
  onToast: (msg: string) => void;
  onBrowse: () => void;
}) {
  const { cart, setQty, removeFromCart } = useShop();
  const [code, setCode] = useState('');
  const [discountApplied, setDiscountApplied] = useState(false);
  if (!open) return null;

  const count = cart.reduce((n, i) => n + i.qty, 0);
  const subtotal = cart.reduce((sum, item) => {
    const p = PRODUCTS.find((x) => x.id === item.productId);
    return sum + (p ? p.price * item.qty : 0);
  }, 0);
  const discount = discountApplied ? Math.round(subtotal * 0.1) : 0;
  const shipping = subtotal === 0 ? 0 : subtotal - discount >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const total = subtotal - discount + shipping;
  const remain = Math.max(0, FREE_SHIPPING_THRESHOLD - (subtotal - discount));

  return (
    <div className="fixed inset-0 z-[60] bg-[rgba(15,14,12,.52)]" onClick={onClose}>
      <aside
        className="fixed right-0 top-0 flex h-[100dvh] w-[min(430px,94vw)] flex-col bg-[var(--surface)] shadow-[var(--shadow)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--line)] px-5 py-[18px]">
          <h3 className="m-0 text-xl">購物車 {count ? `（${count} 件）` : ''}</h3>
          <button onClick={onClose} aria-label="關閉購物車" className="grid h-10 w-10 place-items-center rounded-full border border-[var(--line)] bg-[var(--bg)] text-[17px]">
            ✕
          </button>
        </div>
        <div className="flex-1 overflow-auto px-5 py-2">
          {cart.length === 0 && (
            <div className="px-2.5 py-14 text-center leading-[1.8] text-[var(--muted)]">
              購物車還是空的。
              <br />
              去挑一件喜歡的家具吧。
            </div>
          )}
          {cart.map((item) => {
            const p = PRODUCTS.find((x) => x.id === item.productId);
            if (!p) return null;
            return (
              <div key={`${item.productId}-${item.colour}`} className="grid grid-cols-[76px_1fr_auto] gap-3.5 border-b border-[var(--line)] py-4">
                <img src={p.image} alt={p.name} className="h-[76px] w-[76px] rounded-xl object-cover" />
                <div>
                  <h4 className="m-0 mb-[3px] font-sans text-[15px] font-bold">{p.name}</h4>
                  <span className="text-[13px] text-[var(--muted)]">
                    {p.category}・{formatPrice(p.price)}
                  </span>
                  <span className="mt-1 inline-flex items-center gap-1.5 text-xs text-[var(--muted)]">
                    <i
                      role="img"
                      aria-label={`所選顏色 ${item.colour}`}
                      className="h-3 w-3 rounded-full border border-[var(--line)]"
                      style={{ backgroundColor: item.colour }}
                    />
                    顏色
                  </span>
                  <br />
                  <span className="mt-2 inline-flex items-center gap-0.5 rounded-full border border-[var(--line)]">
                    <button onClick={() => setQty(item.productId, item.colour, item.qty - 1)} aria-label="減少" className="h-[34px] w-[34px] bg-transparent text-base">
                      −
                    </button>
                    <b className="min-w-6 text-center">{item.qty}</b>
                    <button onClick={() => setQty(item.productId, item.colour, item.qty + 1)} aria-label="增加" className="h-[34px] w-[34px] bg-transparent text-base">
                      ＋
                    </button>
                  </span>{' '}
                  <button
                    onClick={() => {
                      removeFromCart(item.productId, item.colour);
                      onToast('已移除商品');
                    }}
                    className="border-0 bg-transparent p-2 text-[13px] text-[var(--muted)] underline"
                  >
                    移除
                  </button>
                </div>
                <b>{formatPrice(p.price * item.qty)}</b>
              </div>
            );
          })}
        </div>
        <div className="border-t border-[var(--line)] px-5 py-[18px]">
          {cart.length === 0 ? (
            <button onClick={onBrowse} className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[var(--accent)] px-[26px] font-bold text-[var(--accent-ink)]">
              開始逛逛
            </button>
          ) : (
            <>
              {remain > 0 ? (
                <div className="text-sm">
                  再買 <b>{formatPrice(remain)}</b> 即可免運費
                </div>
              ) : (
                <div className="text-sm font-bold text-[var(--accent)]">已達免運門檻 🎉</div>
              )}
              <div className="my-2 h-[7px] overflow-hidden rounded-full bg-[var(--surface2)]">
                <i className="block h-full rounded-full bg-[var(--accent)] transition-all" style={{ width: `${Math.min(100, ((subtotal - discount) / FREE_SHIPPING_THRESHOLD) * 100)}%` }} />
              </div>
              <div className="mb-3.5 flex gap-2">
                <input
                  value={discountApplied ? DISCOUNT_CODE : code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="優惠碼（試試 MUJING10）"
                  aria-label="優惠碼"
                  className="min-h-11 min-w-0 flex-1 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 uppercase"
                />
                <button
                  onClick={() => {
                    if (code.trim() === DISCOUNT_CODE) {
                      setDiscountApplied(true);
                      onToast('優惠碼套用成功，享 9 折');
                    } else {
                      setDiscountApplied(false);
                      onToast('優惠碼無效，請再確認');
                    }
                  }}
                  className="min-h-11 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-[18px] font-bold"
                >
                  套用
                </button>
              </div>
              <div className="text-sm">
                <div className="flex justify-between py-1 text-[var(--muted)]">
                  <span>小計</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between py-1 text-[var(--muted)]">
                    <span>優惠碼折扣（9 折）</span>
                    <span>−{formatPrice(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between py-1 text-[var(--muted)]">
                  <span>運費</span>
                  <span>{shipping ? formatPrice(shipping) : '免運'}</span>
                </div>
                <div className="mt-2 flex justify-between border-t border-dashed border-[var(--line)] pt-3 text-[19px] font-black text-[var(--ink)]">
                  <span>總計</span>
                  <span>{formatPrice(total)}</span>
                </div>
              </div>
              <button
                onClick={() => onCheckout(discount)}
                className="mt-3.5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-[26px] font-bold text-[var(--accent-ink)]"
              >
                前往結帳 →
              </button>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
