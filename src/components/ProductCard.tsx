import { Product, formatPrice, stars } from '../lib/products';
import { useShop } from '../lib/store';

export default function ProductCard({
  product,
  onView,
  onAdded,
}: {
  product: Product;
  onView: (p: Product) => void;
  onAdded: (name: string) => void;
}) {
  const { favourites, toggleFavourite, addToCart } = useShop();
  const fav = favourites.includes(product.id);
  return (
    <article className="card-hover relative flex flex-col overflow-hidden rounded-[18px] border border-[var(--line)] bg-[var(--surface)]">
      <button onClick={() => onView(product)} className="ph relative block aspect-[4/3] w-full overflow-hidden bg-[var(--surface2)] p-0 text-left" aria-label={`查看 ${product.name}`}>
        <img src={product.image} alt={product.name} loading="lazy" className="h-full w-full object-cover" />
        {product.badge && (
          <span className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-bold text-white ${product.badge === '特價' ? 'bg-[var(--sale)]' : 'bg-[var(--accent)]'}`}>
            {product.badge}
          </span>
        )}
      </button>
      <button
        onClick={() => toggleFavourite(product.id)}
        aria-label={`收藏 ${product.name}`}
        className={`absolute right-2.5 top-2.5 grid h-[38px] w-[38px] place-items-center rounded-full text-[17px] ${fav ? 'text-[var(--sale)]' : 'text-[#8a857c]'} bg-white/90`}
      >
        {fav ? '♥' : '♡'}
      </button>
      <div className="flex flex-1 flex-col gap-[5px] p-4">
        <span className="text-xs font-bold tracking-[0.14em] text-[var(--walnut)]">{product.category}</span>
        <h3 onClick={() => onView(product)} className="m-0 cursor-pointer text-lg">
          {product.name}
        </h3>
        <span className="text-[13px] text-[var(--muted)]">{product.material}</span>
        <span className="text-[13px] tracking-[2px] text-[#d99a2b]">
          {stars(product.rating)}
          <span className="ml-1 tracking-normal text-[var(--muted)]">
            {product.rating}（{product.reviews} 則評價）
          </span>
        </span>
        <div className="mt-auto flex flex-col gap-2.5 pt-2.5">
          <span className="text-[19px] font-black">
            {formatPrice(product.price)}
            {product.originalPrice && <s className="ml-1.5 text-sm font-normal text-[var(--muted)]">{formatPrice(product.originalPrice)}</s>}
          </span>
          <button
            onClick={() => {
              addToCart(product.id, product.colours[0], 1);
              onAdded(product.name);
            }}
            className="min-h-[42px] w-full rounded-full bg-[var(--ink)] py-2.5 font-bold text-[var(--bg)] active:scale-[0.96]"
          >
            加入購物車
          </button>
        </div>
      </div>
    </article>
  );
}
