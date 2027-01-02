import { ArrowDown } from "lucide-react";
import { HeroCarousel } from "@/components/hero-carousel";
import { ProductImage } from "@/components/product-image";
import { SectionCarousel } from "@/components/section-carousel";
import { ContinueBrowsing } from "@/components/view-history";
import { getProducts } from "@/lib/products";
import { Button } from "@/components/ui/button";
import type { ProductOut } from "@/api/types";

export default async function Home() {
  let items: ProductOut[] = [];
  try {
    const data = await getProducts({ limit: 6 });
    items = data.items;
  } catch {}
  let latest: ProductOut[] = [];
  try {
    const data = await getProducts({ limit: 5, order: "desc" });
    latest = data.items;
  } catch {}
  return <div className="site-container pt-6 pb-16 sm:pb-24">
    <section className="grid overflow-hidden rounded-2xl bg-tile lg:grid-cols-[1.1fr_1fr]">
      <div className="flex flex-col items-start justify-center px-6 py-10 sm:px-12 sm:py-16">
        <h1 className="max-w-xl text-[clamp(2.5rem,5vw,4.25rem)] font-bold leading-[1.05] tracking-[-0.035em]">Explore the catalogue.</h1>
        <p className="mt-5 max-w-sm leading-relaxed text-muted-foreground">Discover products, check availability and find what you need.</p>
        <Button asChild size="lg" className="mt-8 rounded-full"><a href="/products">Browse products<ArrowDown /></a></Button>
      </div>
      {items.length > 0 ? <HeroCarousel products={items.slice(0, 6)} /> : <ProductImage className="m-auto h-64 w-full p-6" />}
    </section>
    <div className="mt-12 flex flex-col gap-12 sm:mt-16">
      <ContinueBrowsing />
      <SectionCarousel title="Recommended for you" products={[]} />
      {latest.length > 0 && <SectionCarousel title="Latest additions" products={latest} />}
    </div>
    <Button asChild size="lg" className="mt-12 rounded-full"><a href="/products">View more<ArrowDown /></a></Button>
  </div>;
}
