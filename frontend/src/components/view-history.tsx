"use client";
import { useEffect, useState } from "react";
import type { ProductOut } from "@/api/types";
import { SectionCarousel } from "@/components/section-carousel";

const STORAGE_KEY = "viewed-products";
const MAX_VIEWED = 5;

function readViewed(): ProductOut[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ProductOut[]) : [];
  } catch {
    return [];
  }
}

export function TrackProductView({ product }: { product: ProductOut }) {
  useEffect(() => {
    try {
      const next = [product, ...readViewed().filter((p) => p.id !== product.id)].slice(0, MAX_VIEWED);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
  }, [product]);
  return null;
}

export function ContinueBrowsing() {
  const [items, setItems] = useState<ProductOut[]>([]);
  useEffect(() => { setItems(readViewed()); }, []);
  return <SectionCarousel title="Continue browsing" products={items} />;
}
