import Image from 'next/image';
import Link from 'next/link';

export default function CategoryCard({
  href,
  name,
  image,
  imageAlt,
  description,
  headingLevel: Heading = 'h2',
}: {
  href: string;
  name: string;
  image?: string;
  imageAlt?: string;
  description?: string;
  /** 放在有 h2 的區塊裡時改用 h3，維持標題層級 */
  headingLevel?: 'h2' | 'h3';
}) {
  return (
    <Link
      href={href}
      className="group overflow-hidden rounded-[18px] border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] no-underline transition-transform hover:-translate-y-1"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[var(--surface2)]">
        {image && (
          <Image
            src={image}
            alt={imageAlt ?? ''}
            fill
            sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 400px"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
      </div>
      <div className="p-5">
        <div className="flex items-center justify-between gap-3">
          <Heading className="m-0 text-xl">{name}</Heading>
          <span aria-hidden="true" className="text-lg transition-transform group-hover:translate-x-1">
            →
          </span>
        </div>
        {description && <p className="mb-0 mt-2 text-sm leading-[1.7] text-[var(--muted)]">{description}</p>}
      </div>
    </Link>
  );
}
