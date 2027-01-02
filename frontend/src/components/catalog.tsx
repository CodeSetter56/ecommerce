import Link from "next/link";
import type { ProductOut } from "@/api/types";
import { ProductGrid } from "@/components/product-grid";
import { ServerPagination } from "@/components/pagination";
import { EmptyState } from "@/components/page-ui";

export const CATALOG_PAGE_SIZE = 12;
// The API has no categories, so the pills filter on stock, which it does have.
const FILTERS = {
  All: undefined,
  "In stock": "in",
  "Low stock": "low",
  "Out of stock": "out",
} as const;
type StockFilter = (typeof FILTERS)[keyof typeof FILTERS];

function hrefFor(q: string, stock: StockFilter | undefined, page: number) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (stock) params.set("stock", stock);
  if (page > 1) params.set("page", String(page));
  const qs = params.toString();
  return `/products${qs ? `?${qs}` : ""}`;
}

export function Catalog({ items, total, page, q = "", stock }: { items: ProductOut[]; total: number; page: number; q?: string; stock?: StockFilter }) {
  const count = Math.max(1, Math.ceil(total / CATALOG_PAGE_SIZE));

  return <>
    <div className="mb-8 flex flex-wrap justify-center gap-2 sm:gap-3" role="group" aria-label="Filter by availability">
      {(Object.keys(FILTERS) as (keyof typeof FILTERS)[]).map((name) => { const value = FILTERS[name]; return <Link key={name} href={hrefFor(q, value, 1)} className="pill" data-active={stock === value ? "true" : undefined}>{name}</Link>; })}
    </div>
    <p className="mb-4 text-sm text-muted-foreground" aria-live="polite">
      {total} {total === 1 ? "product" : "products"}{q && <> matching “{q}” · <Link href={hrefFor("", stock, 1)} className="font-medium text-primary underline">Clear search</Link></>}
    </p>
    {items.length === 0 ? <EmptyState title="No matching products" description="Try another search or filter." /> : <ProductGrid products={items} />}
    <ServerPagination page={page} count={count} makeHref={(p) => hrefFor(q, stock, p)} />
  </>;
}
