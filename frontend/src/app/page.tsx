import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { ProductGrid } from "@/components/product-grid";
import { CatalogFailure } from "@/components/catalog-error";
import { getProducts } from "@/lib/products";
import { formatCents } from "@/lib/format";
import { Button } from "@/components/ui/button";
import type { ProductOut } from "@/api/types";

export default async function Home() {
  let products: ProductOut[] = [];
  let failed = false;
  try { products = await getProducts(); } catch { failed = true; }
  const first = products[0];
  return <div className="site-container pt-6 pb-16 sm:pt-9 sm:pb-24">
    <section className="editorial-hero grid overflow-hidden rounded-xl border bg-card lg:grid-cols-[1.3fr_1fr]">
      <div className="hero-enter flex flex-col items-start justify-center px-6 py-12 sm:px-11 sm:py-16 lg:px-14 lg:py-20">
        <h1 className="max-w-xl font-serif text-[clamp(2.75rem,5.6vw,5.1rem)] font-medium leading-[1.01] tracking-[-0.047em]">Explore the<br className="hidden sm:block"/> catalogue.</h1>
        <p className="mt-6 max-w-sm text-base leading-relaxed text-muted-foreground">Discover products, check availability and find what you need.</p>
        <Button asChild size="lg" className="mt-8"><a href="#products">Browse products<ArrowDown/></a></Button>
      </div>
      <div className="hero-art flex min-h-[250px] flex-col justify-end gap-5 px-6 py-9 sm:px-10 sm:py-12 lg:min-h-[360px] lg:p-12">
        {first ? <><p className="text-xs font-medium uppercase tracking-[.16em] text-primary-foreground">From the catalogue</p><h2 className="max-w-lg wrap-anywhere font-serif text-3xl font-medium leading-[1.07] tracking-tight sm:text-4xl lg:text-5xl">{first.name}</h2>{first.description && <p className="max-w-md line-clamp-3 wrap-anywhere text-sm leading-relaxed text-primary-foreground">{first.description}</p>}<div className="flex flex-wrap items-center justify-between gap-4 border-t-2 border-primary-foreground/60 pt-5"><span className="font-semibold text-xl tabular-nums">{formatCents(first.price_cents)}</span><Link href={`/products/${first.id}`} className="flex min-h-11 items-center gap-2 text-sm font-medium underline-offset-4 hover:underline focus-visible:outline-primary-foreground">View product <ArrowUpRight className="size-4"/></Link></div></> :
          <div className="relative flex min-h-32 flex-col justify-end"><span className="font-serif text-4xl font-medium tracking-tight">E-commerce.</span><p className="mt-2 text-sm text-primary-foreground">{failed ? "Catalogue temporarily unavailable" : "Catalogue"}</p></div>}
      </div>
    </section>
    <section id="products" className="mt-12 scroll-mt-24 sm:mt-16" aria-labelledby="catalog-title">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b pb-5">
        <h2 className="section-title" id="catalog-title">Products</h2>
        {!failed && <span className="text-sm tabular-nums text-muted-foreground">{products.length} {products.length === 1 ? "product" : "products"}</span>}
      </div>
      {failed ? <CatalogFailure message="Could not load the catalogue. Please try again."/> : <ProductGrid products={products}/>}
    </section>
  </div>;
}