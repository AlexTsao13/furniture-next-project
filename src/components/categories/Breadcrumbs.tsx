import Link from 'next/link';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

/** 最後一項是目前頁面：沒有連結，加上 aria-current="page"。 */
export default function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="麵包屑" className="mb-7">
      <ol className="m-0 flex list-none flex-wrap items-center gap-2 p-0 text-sm text-[var(--muted)]">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="flex items-center gap-2">
              {index > 0 && <span aria-hidden="true">/</span>}
              {isLast || !item.href ? (
                <span aria-current={isLast ? 'page' : undefined} className={isLast ? 'text-[var(--ink)]' : undefined}>
                  {item.label}
                </span>
              ) : (
                <Link href={item.href} className="text-[var(--muted)] hover:text-[var(--ink)]">
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
