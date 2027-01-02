"use client";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import type { ProductOut } from "@/api/types";
import { Button } from "@/components/ui/button";
import { ProductCard } from "./product-card";

const INTERVAL_MS = 4000;
const VIEW_SIZE = 4; // 3 large + 1 small per view

export function ProductRow({ title, products }: { title: string; products: ProductOut[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [engaged, setEngaged] = useState(false);
  const total = products.length;
  const rotating = total >= VIEW_SIZE;
  const current = rotating ? index % total : 0;
  const go = (step: number) => setIndex((current + step + total) % total);

  useEffect(() => {
    if (!rotating || paused || engaged) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => setIndex((i) => i + 1), INTERVAL_MS);
    return () => window.clearTimeout(id);
  }, [index, rotating, paused, engaged]);

  const view: ProductOut[] = [];
  if (total > 0) {
    if (!rotating) view.push(...products);
    else for (let i = 0; i < VIEW_SIZE; i++) view.push(products[(current + i) % total]);
  }

  return <section aria-label={title} className="mt-14 sm:mt-20"
    onMouseEnter={() => setEngaged(true)} onMouseLeave={() => setEngaged(false)}
    onFocus={() => setEngaged(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setEngaged(false); }}>
    <div className="mb-5 flex items-center justify-between gap-3">
      <h2 className="text-xl font-bold uppercase tracking-tight sm:text-2xl">{title}</h2>
      {rotating && <div className="flex gap-1">
        <Button variant="ghost" size="icon" aria-label="Previous product" onClick={() => go(-1)}><ChevronLeft /></Button>
        <Button variant="ghost" size="icon" aria-label={paused ? "Start rotation" : "Pause rotation"} onClick={() => setPaused(!paused)}>{paused ? <Play /> : <Pause />}</Button>
        <Button variant="ghost" size="icon" aria-label="Next product" onClick={() => go(1)}><ChevronRight /></Button>
      </div>}
    </div>
    {total === 0 ? <div className="flex flex-col gap-4 sm:flex-row">
      {[0, 1, 2].map((i) => <div key={i} aria-hidden="true" className="h-56 rounded-xl border border-dashed border-border bg-tile/40 sm:flex-1" />)}
      <div aria-hidden="true" className="h-56 w-full rounded-xl border border-dashed border-border bg-tile/40 sm:w-52" />
    </div> : <div key={current} className="slide-in flex flex-col gap-4 sm:flex-row">
      {view.map((p, i) => <div key={p.id} className={i === VIEW_SIZE - 1 && view.length === VIEW_SIZE ? "w-full sm:w-52" : "sm:flex-1"}><ProductCard product={p} /></div>)}
    </div>}
  </section>;
}
