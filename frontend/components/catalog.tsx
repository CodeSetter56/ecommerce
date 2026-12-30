"use client";
import { useState } from "react";
import Link from "next/link";
import type { ProductOut } from "@/api/types";
import { ProductGrid } from "@/components/product-grid";
import { Pagination, paginate } from "@/components/pagination";
import { EmptyState } from "@/components/page-ui";

const PAGE_SIZE = 12;
// The API has no categories, so the pills filter on stock, which it does have.
const FILTERS = {
  All: () => true,
  "In stock": (p: ProductOut) => p.stock_qty > 0,
  "Low stock": (p: ProductOut) => p.stock_qty > 0 && p.stock_qty <= 5,
  "Out of stock": (p: ProductOut) => p.stock_qty <= 0,
};

export function Catalog({ products, query = "" }: { products: ProductOut[]; query?: string }) {
  const [filter, setFilter] = useState<keyof typeof FILTERS>("All");
  const [page, setPage] = useState(1);
  const needle = query.trim().toLowerCase();
  const matches = products.filter((p) => FILTERS[filter](p) && `${p.name} ${p.description}`.toLowerCase().includes(needle));
  const { visible, count, current } = paginate(matches, page, PAGE_SIZE);
  function changePage(next: number) {
    setPage(next);
    document.getElementById("products")?.scrollIntoView();
  }
  return <>
    <div className="mb-8 flex flex-wrap justify-center gap-2 sm:gap-3" role="group" aria-label="Filter by availability">
      {(Object.keys(FILTERS) as (keyof typeof FILTERS)[]).map((name) => <button key={name} type="button" className="pill" aria-pressed={filter === name} onClick={() => { setFilter(name); setPage(1); }}>{name}</button>)}
    </div>
    <p className="mb-4 text-sm text-muted-foreground" aria-live="polite">
      {matches.length} {matches.length === 1 ? "product" : "products"}{needle && <> matching “{query.trim()}” · <Link href="/#products" className="font-medium text-primary underline">Clear search</Link></>}
    </p>
    {products.length > 0 && matches.length === 0 ? <EmptyState title="No matching products" description="Try another search or filter." /> : <ProductGrid products={visible} />}
    <Pagination page={current} count={count} onChange={changePage} />
  </>;
}
