import type { Metadata } from 'next';
import FavouritesList from '../../components/favourites/FavouritesList';

export const metadata: Metadata = {
  title: '我的收藏',
};

export default function FavouritesPage() {
  return (
    <div className="mx-auto max-w-[1240px] px-5 py-10 sm:py-14">
      <div className="mb-7">
        <p className="mb-2 text-xs font-bold tracking-[0.2em] text-[var(--walnut)]">FAVOURITES</p>
        <h1 className="m-0 text-[clamp(28px,4vw,40px)]">我的收藏</h1>
      </div>
      <FavouritesList />
    </div>
  );
}
