"use client";
import { useEffect, useId, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ProductOut } from "@/api/types";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/product-card";

const INTERVAL_MS = 4000;

export function SectionCarousel({ title, products }: { title: string; products: ProductOut[] }) {
  const [index, setIndex] = useState(0);
  const [engaged, setEngaged] = useState(false);
  const headingId = useId();
  const total = products.length;
  const current = index % total;
  const product = products[current];

  useEffect(() => {
    if (engaged || total < 2) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => setIndex((i) => (i + 1) % total), INTERVAL_MS);
    return () => window.clearTimeout(id);
  }, [index, engaged, total]);

  const go = (step: number) => setIndex((current + step + total) % total);

  return <section aria-labelledby={headingId}>
    <h2 id={headingId} className="section-title mb-4">{title}</h2>
    {product && <div className="relative"
      onMouseEnter={() => setEngaged(true)} onMouseLeave={() => setEngaged(false)}
      onFocus={() => setEngaged(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setEngaged(false); }}>
      <div key={product.id} className="slide-in mx-auto w-full max-w-xs" role="group" aria-roledescription="slide" aria-label={`${current + 1} of ${total}`}>
        <ProductCard product={product} />
      </div>
      {total > 1 && <>
        <Button variant="ghost" size="icon" aria-label={`Previous in ${title}`} onClick={() => go(-1)} className="absolute left-0 top-1/2 -translate-y-1/2 rounded-full bg-background/70 shadow-sm backdrop-blur-sm"><ChevronLeft /></Button>
        <Button variant="ghost" size="icon" aria-label={`Next in ${title}`} onClick={() => go(1)} className="absolute right-0 top-1/2 -translate-y-1/2 rounded-full bg-background/70 shadow-sm backdrop-blur-sm"><ChevronRight /></Button>
      </>}
    </div>}
  </section>;
}
