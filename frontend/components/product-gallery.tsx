"use client";
import { useState } from "react";
import type { ProductOut } from "@/api/types";
import { productImages } from "@/lib/product-image";
import { ProductImage } from "@/components/product-image";

export function ProductGallery({ product }: { product: ProductOut }) {
  const [view, setView] = useState(0);
  return <div className="flex min-w-0 flex-col-reverse gap-3 sm:flex-row sm:gap-5">
    <div className="flex gap-3 sm:flex-col">
      {productImages(product).map((image, i) => <button key={image.src} type="button" aria-label={image.label} aria-pressed={view === i} onClick={() => setView(i)}
        className="size-16 rounded-lg border-2 border-transparent bg-tile p-1 aria-pressed:border-primary sm:size-20">
        <ProductImage product={product} view={i} className="size-full" />
      </button>)}
    </div>
    <div className="flex flex-1 items-center rounded-xl bg-tile p-6">
      <ProductImage product={product} view={view} className="h-64 w-full sm:h-[26rem]" />
    </div>
  </div>;
}
