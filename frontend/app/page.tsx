import { ArrowDown } from "lucide-react";
import { Catalog } from "@/components/catalog";
import { HeroCarousel } from "@/components/hero-carousel";
import { CatalogFailure } from "@/components/catalog-error";
import { ProductImage } from "@/components/product-image";
import { getProducts } from "@/lib/products";
import { Button } from "@/components/ui/button";
import type { ProductOut } from "@/api/types";

export default async function Home({ searchParams }: PageProps<"/">) {
  const { q } = await searchParams;
  const query = typeof q === "string" ? q : "";
  let products: ProductOut[] = [];
  let failed = false;
  try { products = await getProducts(); } catch { failed = true; }
  return <div className="site-container pt-6 pb-16 sm:pb-24">
    <section className="grid overflow-hidden rounded-2xl bg-tile lg:grid-cols-[1.1fr_1fr]">
      <div className="flex flex-col items-start justify-center px-6 py-10 sm:px-12 sm:py-16">
        <h1 className="max-w-xl text-[clamp(2.5rem,5vw,4.25rem)] font-bold leading-[1.05] tracking-[-0.035em]">Explore the catalogue.</h1>
        <p className="mt-5 max-w-sm leading-relaxed text-muted-foreground">Discover products, check availability and find what you need.</p>
        <Button asChild size="lg" className="mt-8 rounded-full"><a href="#products">Browse products<ArrowDown /></a></Button>
      </div>
      {products.length > 0 ? <HeroCarousel products={products.slice(0, 6)} /> : <ProductImage className="m-auto h-64 w-full p-6" />}
    </section>
    <section id="products" className="mt-14 scroll-mt-24 sm:mt-20" aria-labelledby="catalog-title">
      <div className="mb-7 text-center">
        <h2 className="text-3xl font-bold uppercase tracking-tight sm:text-4xl" id="catalog-title">Our products</h2>
        <p className="mx-auto mt-3 max-w-sm text-muted-foreground">Everything in the store, with live prices and stock.</p>
      </div>
      {failed ? <CatalogFailure message="Could not load the catalogue. Please try again." /> : <Catalog key={query} products={products} query={query} />}
    </section>
  </div>;
}
