import { Catalog, CATALOG_PAGE_SIZE } from "@/components/catalog";
import { CatalogFailure } from "@/components/catalog-error";
import { getProducts } from "@/lib/products";
import type { ProductOut } from "@/api/types";

export default async function Products({ searchParams }: PageProps<"/products">) {
  const { q, stock, page } = await searchParams;
  const query = typeof q === "string" ? q.trim() : "";
  const stockValue = stock === "in" || stock === "low" || stock === "out" ? stock : undefined;
  const pageNum = Math.max(1, Number.parseInt(typeof page === "string" ? page : "", 10) || 1);
  let items: ProductOut[] = [];
  let total = 0;
  let failed = false;
  try {
    const data = await getProducts({ page: pageNum, limit: CATALOG_PAGE_SIZE, ...(query ? { q: query } : {}), ...(stockValue ? { stock: stockValue } : {}) });
    items = data.items; total = data.total;
  } catch { failed = true; }
  return <div className="site-container pt-6 pb-16 sm:pb-24">
    <section aria-labelledby="catalog-title">
      <div className="mb-7 text-center">
        <h1 className="text-3xl font-bold uppercase tracking-tight sm:text-4xl" id="catalog-title">Our products</h1>
        <p className="mx-auto mt-3 max-w-sm text-muted-foreground">Everything in the store, with live prices and stock.</p>
      </div>
      {failed ? <CatalogFailure message="Could not load the catalogue. Please try again." /> : <Catalog items={items} total={total} page={pageNum} q={query} stock={stockValue} />}
    </section>
  </div>;
}
