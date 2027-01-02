"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ProductOut } from "@/api/types";
import { formatCents } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { ProductImage } from "@/components/product-image";

const INTERVAL_MS = 4000;

export function HeroCarousel({ products }: { products: ProductOut[] }) {
  const [index, setIndex] = useState(0);
  const [engaged, setEngaged] = useState(false);
  const total = products.length;
  const current = index % total;
  const product = products[current];
  const go = (step: number) => setIndex((current + step + total) % total);

  useEffect(() => {
    if (engaged || total < 2) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => setIndex((i) => (i + 1) % total), INTERVAL_MS);
    return () => window.clearTimeout(id);
  }, [index, engaged, total]);

  return <section aria-roledescription="carousel" aria-label="Products from the catalogue" className="relative flex min-w-0 flex-col justify-center gap-3 p-5 sm:p-8"
    onMouseEnter={() => setEngaged(true)} onMouseLeave={() => setEngaged(false)}
    onFocus={() => setEngaged(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setEngaged(false); }}>
    <div key={product.id} className="slide-in" role="group" aria-roledescription="slide" aria-label={`${current + 1} of ${total}`}>
      <Link href={`/products/${product.id}`} className="block rounded-xl">
        <ProductImage product={product} className="mx-auto h-52 w-full sm:h-72" />
        <span className="mt-3 flex items-start justify-between gap-4">
          <span className="line-clamp-2 min-h-12 min-w-0 wrap-anywhere text-lg font-semibold leading-6">{product.name}</span>
          <span className="shrink-0 text-lg font-bold tabular-nums text-primary">{formatCents(product.price_cents)}</span>
        </span>
      </Link>
    </div>
    {total > 1 && <>
      <Button variant="ghost" size="icon" aria-label="Previous product" onClick={() => go(-1)} className="absolute left-0 top-1/2 -translate-y-1/2 rounded-full bg-background/70 shadow-sm backdrop-blur-sm"><ChevronLeft /></Button>
      <Button variant="ghost" size="icon" aria-label="Next product" onClick={() => go(1)} className="absolute right-0 top-1/2 -translate-y-1/2 rounded-full bg-background/70 shadow-sm backdrop-blur-sm"><ChevronRight /></Button>
    </>}
  </section>;
}
