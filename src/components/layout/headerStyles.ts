// 頁首圖示按鈕與數字徽章的共用樣式。放在一般模組，Server 與 Client Component 都能 import。
export const headerIconClass =
  'relative grid h-[42px] w-[42px] place-items-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-lg text-[var(--ink)]';
export const badgeClass =
  'absolute -right-1 -top-1 grid h-[19px] min-w-[19px] place-items-center rounded-full bg-[var(--sale)] px-1 text-[11px] font-bold text-white';
