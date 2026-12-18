import Image from 'next/image';
import Link from 'next/link';
import { formatPrice, stars } from '@/lib/format';
import type { Product } from '@/lib/products';
import AddToCartButton from '@/components/products/AddToCartButton';
import FavouriteButton from '@/components/products/FavouriteButton';

// 沒有 'use client'：Server Component 與 Client Component 都能直接使用，互動部分交給兩個按鈕。
export default function ProductCard({ product }: { product: Product }) {
  return (
    <article className="card-hover relative flex flex-col overflow-hidden rounded-[18px] border border-[var(--line)] bg-[var(--surface)]">
      <Link href={`/products/items/${product.id}`} className="group flex flex-col">
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--surface2)]">
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 639px) 50vw, 300px"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
          {product.badge && (
            <span
              className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-bold text-white ${product.badge === '特價' ? 'bg-[var(--sale)]' : 'bg-[var(--accent)]'}`}
            >
              {product.badge}
            </span>
          )}
        </div>
        <h3 className="m-0 px-4 pt-4 text-lg group-hover:underline">{product.name}</h3>
      </Link>
      <div className="absolute right-2.5 top-2.5">
        <FavouriteButton productId={product.id} productName={product.name} />
      </div>
      <div className="flex flex-1 flex-col gap-[5px] px-4 pb-4 pt-[5px]">
        <span className="text-[13px] text-[var(--muted)]">{product.material}</span>
        <span className="text-[13px] tracking-[2px] text-[#d99a2b]">
          <span aria-hidden="true">{stars(product.rating)}</span>
          <span className="ml-1 tracking-normal text-[var(--muted)]">
            <span className="sr-only">評分 </span>
            {product.rating}（{product.reviews} 則評價）
          </span>
        </span>
        <div className="mt-auto flex flex-col gap-2.5 pt-2.5">
          <span className="text-[19px] font-black">
            {formatPrice(product.price)}
            {product.originalPrice && (
              <s className="ml-1.5 text-sm font-normal text-[var(--muted)]">
                <span className="sr-only">原價 </span>
                {formatPrice(product.originalPrice)}
              </s>
            )}
          </span>
          <AddToCartButton
            productId={product.id}
            productName={product.name}
            defaultColour={product.colours[0]}
            stock={product.stock}
          />
        </div>
      </div>
    </article>
  );
}
