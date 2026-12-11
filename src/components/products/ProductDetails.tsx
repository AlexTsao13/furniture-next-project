'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useShop } from '../../lib/store';
import type { Product } from '../../lib/products';

type ProductDetail = Product & { categoryId: string };

export default function ProductDetails({ productId }: { productId: string }) {
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [colour, setColour] = useState('');
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const addToCart = useShop((state) => state.addToCart);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProduct() {
      setLoading(true);
      setError('');
      setProduct(null);
      setAdded(false);

      try {
        const response = await fetch(`/api/products/${encodeURIComponent(productId)}`, {
          signal: controller.signal,
        });
        const result: { data?: ProductDetail; error?: string } = await response.json();
        if (!response.ok || !result.data) {
          throw new Error(result.error ?? '商品載入失敗，請稍後再試。');
        }
        setProduct(result.data);
        setColour(result.data.colours[0] ?? '');
      } catch (cause) {
        if (!controller.signal.aborted) {
          setError(cause instanceof Error ? cause.message : '商品載入失敗，請稍後再試。');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadProduct();
    return () => controller.abort();
  }, [productId]);

  return (
    <>
      <header className="border-b border-[var(--line)] bg-[var(--surface)]">
        <div className="mx-auto flex h-16 w-full items-center justify-between px-[clamp(20px,3vw,72px)]">
          <Link href="/" className="font-serif text-xl font-black tracking-[0.12em] text-[var(--ink)] no-underline">木境家居</Link>
          <Link href="/products" className="text-sm font-bold text-[var(--muted)] no-underline hover:text-[var(--ink)]">所有商品分類</Link>
        </div>
      </header>

      <main className="mx-auto min-h-screen max-w-[1240px] px-5 py-8 sm:py-12">
        <Link href="/products" className="mb-6 inline-flex text-sm text-[var(--muted)] no-underline hover:text-[var(--ink)]">← 回商品分類</Link>

        {loading ? (
          <p role="status" className="py-20 text-center text-[var(--muted)]">正在載入商品…</p>
        ) : error || !product ? (
          <div role="alert" className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] px-5 py-16 text-center">
            <h1 className="m-0 text-2xl">{error || '找不到這項商品'}</h1>
            <p className="mb-0 mt-3 text-[var(--muted)]">請返回商品分類，瀏覽其他商品。</p>
          </div>
        ) : (
          <article className="grid overflow-hidden rounded-[22px] border border-[var(--line)] bg-[var(--surface)] md:grid-cols-2">
            <div className="relative aspect-[4/3] bg-[var(--surface2)] md:aspect-auto md:min-h-[560px]">
              <Image src={product.image} alt={product.name} fill priority sizes="(max-width: 767px) 100vw, 50vw" className="object-cover" />
            </div>

            <div className="p-6 sm:p-9 lg:p-12">
              <p className="mb-2 text-xs font-bold tracking-[0.16em] text-[var(--walnut)]">PRODUCT DETAILS</p>
              <h1 className="m-0 text-[clamp(26px,3.5vw,38px)] leading-[1.35]">{product.name}</h1>
              <p className="mb-0 mt-4 leading-[1.85] text-[var(--muted)]">{product.description}</p>

              <div className="mt-5 text-2xl font-black">
                NT${product.price.toLocaleString('zh-Hant-TW')}
                {product.originalPrice && (
                  <s className="ml-2 text-base font-normal text-[var(--muted)]">NT${product.originalPrice.toLocaleString('zh-Hant-TW')}</s>
                )}
              </div>

              <section className="mt-7" aria-labelledby="colour-label">
                <h2 id="colour-label" className="mb-3 text-sm font-bold">選擇顏色</h2>
                <div className="flex flex-wrap gap-2.5">
                  {product.colours.map((item, index) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => { setColour(item); setAdded(false); }}
                      aria-label={`顏色選項 ${index + 1}`}
                      aria-pressed={colour === item}
                      className={`grid h-10 w-10 place-items-center rounded-full border-2 bg-transparent p-1 ${colour === item ? 'border-[var(--accent)]' : 'border-transparent'}`}
                    >
                      <span className="h-full w-full rounded-full border border-[var(--line)]" style={{ backgroundColor: item }} />
                    </button>
                  ))}
                </div>
              </section>

              <section className="mt-6" aria-labelledby="specs-label">
                <h2 id="specs-label" className="mb-2 text-sm font-bold">商品規格</h2>
                <dl className="m-0 divide-y divide-[var(--line)] border-y border-[var(--line)] text-sm">
                  <div className="flex justify-between gap-5 py-3"><dt className="text-[var(--muted)]">尺寸</dt><dd className="m-0 text-right">{product.size}</dd></div>
                  <div className="flex justify-between gap-5 py-3"><dt className="text-[var(--muted)]">材質</dt><dd className="m-0 text-right">{product.material}</dd></div>
                  <div className="flex justify-between gap-5 py-3"><dt className="text-[var(--muted)]">庫存</dt><dd className="m-0 text-right">{product.stock <= 5 ? `僅剩 ${product.stock} 件` : `${product.stock} 件`}</dd></div>
                </dl>
              </section>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <div className="inline-flex h-11 items-center rounded-full border border-[var(--line)]">
                  <button type="button" onClick={() => setQty((value) => Math.max(1, value - 1))} aria-label="減少數量" className="h-10 w-10 rounded-full bg-transparent">−</button>
                  <span aria-live="polite" className="min-w-7 text-center">{qty}</span>
                  <button type="button" onClick={() => setQty((value) => Math.min(product.stock, value + 1))} aria-label="增加數量" disabled={qty >= product.stock} className="h-10 w-10 rounded-full bg-transparent disabled:cursor-not-allowed disabled:opacity-40">＋</button>
                </div>
                <button
                  type="button"
                  disabled={product.stock === 0 || !colour}
                  onClick={() => { addToCart(product.id, colour, qty); setAdded(true); }}
                  className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-[var(--accent)] px-6 font-bold text-[var(--accent-ink)] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  加入購物車
                </button>
              </div>
              {added && <p role="status" className="mb-0 mt-3 text-sm font-bold text-[var(--accent)]">已將 {qty} 件「{product.name}」加入購物車。</p>}
            </div>
          </article>
        )}
      </main>
    </>
  );
}
