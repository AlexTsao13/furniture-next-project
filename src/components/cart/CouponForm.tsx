'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import type { Coupon } from '../../lib/coupons';
import { fetchCoupon, queryKeys } from '../../lib/queries';
import { useShop } from '../../lib/store';

export default function CouponForm({ coupon }: { coupon: Coupon | null }) {
  const couponCode = useShop((state) => state.couponCode);
  const setCouponCode = useShop((state) => state.setCouponCode);
  const [code, setCode] = useState('');
  const queryClient = useQueryClient();
  const applyCoupon = useMutation({
    mutationFn: fetchCoupon,
    onSuccess: (result) => {
      // 剛驗證過的結果直接放進快取，購物車不必再查一次，畫面也不會閃出載入中。
      queryClient.setQueryData(queryKeys.coupon(result.code), result);
      setCouponCode(result.code);
      setCode('');
    },
  });

  if (couponCode) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5">
        <p role="status" className="m-0 text-sm">
          已套用 <b>{couponCode}</b>
          {coupon && `（${coupon.label}）`}
        </p>
        <button
          type="button"
          onClick={() => {
            setCouponCode(null);
            applyCoupon.reset();
          }}
          className="p-1 text-[13px] text-[var(--muted)] underline"
        >
          移除<span className="sr-only">優惠碼</span>
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (code.trim()) applyCoupon.mutate(code);
      }}
    >
      <div className="flex gap-2">
        <label htmlFor="coupon-code" className="sr-only">
          優惠碼
        </label>
        <input
          id="coupon-code"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          placeholder="優惠碼（試試 MUJING10）"
          autoComplete="off"
          aria-describedby={applyCoupon.isError ? 'coupon-error' : undefined}
          className="min-h-11 min-w-0 flex-1 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5"
        />
        <button
          type="submit"
          disabled={!code.trim() || applyCoupon.isPending}
          className="min-h-11 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-[18px] font-bold disabled:opacity-50"
        >
          {applyCoupon.isPending ? '確認中…' : '套用'}
        </button>
      </div>
      {applyCoupon.isError && (
        <p id="coupon-error" role="alert" className="mb-0 mt-1.5 text-[13px] font-bold text-[var(--sale)]">
          {applyCoupon.error.message}
        </p>
      )}
    </form>
  );
}
