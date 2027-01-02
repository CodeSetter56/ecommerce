import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import { ProductGallery } from "@/components/product-gallery";
import { ProductImage } from "@/components/product-image";
import { ProductTabs } from "@/components/product-tabs";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { ProductAdminActions } from "@/components/product-admin-actions";
import { TrackProductView } from "@/components/view-history";
import { CatalogFailure } from "@/components/catalog-error";
import { BackLink, PageFrame, PageHeading, StockBadge } from "@/components/page-ui";
import { formatCents } from "@/lib/format";
import { getProduct, getProducts } from "@/lib/products";
import type { Paged, ProductOut } from "@/api/types";

type Props = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const product = await getProduct((await params).id);
    return product ? { title: product.name, description: product.description, openGraph: { title: `${product.name} — E-commerce`, description: product.description, type: "website" } } : {};
  } catch { return { title: "Product" }; }
}
export default async function ProductPage({ params }: Props) {
  let product: ProductOut | null;
  try { product = await getProduct((await params).id); } catch {
    return <PageFrame><BackLink href="/">All products</BackLink><PageHeading title="Product details"/><CatalogFailure message="Could not load this product. Please try again."/></PageFrame>;
  }
  if (!product) notFound();
  // Related products are a bonus: the page still works if the list request fails.
  const relatedPage = await getProducts({ limit: 5 }).catch((): Paged<ProductOut> => ({ items: [], total: 0 }));
  const related = relatedPage.items.filter((p) => p.id !== product.id).slice(0, 4);
  return <div className="site-container pt-4 pb-16 sm:pb-24">
    <TrackProductView product={product} />
    <nav aria-label="Breadcrumb" className="mb-3 flex min-h-11 flex-wrap items-center gap-2 text-sm text-muted-foreground">
      <Link href="/" className="hover:text-primary">Home</Link><ChevronRight className="size-3.5" aria-hidden="true" />
      <span aria-current="page" className="wrap-anywhere text-foreground">{product.name}</span>
    </nav>
    <div className="grid items-start gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-11">
      <ProductGallery product={product} />
      <div className="min-w-0">
        <h1 className="page-title">{product.name}</h1>
        <div className="mt-3"><StockBadge stock={product.stock_qty} /></div>
        <p className="mt-4 wrap-anywhere text-4xl font-bold tabular-nums tracking-tight">{formatCents(product.price_cents)}</p>
        {product.description && <p className="mt-4 line-clamp-3 max-w-lg wrap-anywhere leading-7 text-muted-foreground">{product.description}</p>}
        <div className="mt-6"><AddToCartButton productId={product.id} stock={product.stock_qty} /></div>
        <ProductAdminActions productId={product.id} />
      </div>
    </div>
    <ProductTabs description={product.description} details={[["Price", formatCents(product.price_cents)], ["Units in stock", String(product.stock_qty)], ["Product ID", String(product.id)]]} />
    {related.length > 0 && <section className="mt-8" aria-labelledby="related-title">
      <div className="mb-4 flex items-center justify-between gap-4"><h2 id="related-title" className="section-title">Related products</h2><Link href="/products" className="text-link">View all <ArrowRight className="size-4" /></Link></div>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{related.map((p) => <li key={p.id} className="min-w-0">
        <Link href={`/products/${p.id}`} className="flex h-full items-center gap-4 rounded-xl border p-4 transition-colors hover:border-primary">
          <ProductImage product={p} className="size-24 shrink-0 rounded-lg bg-tile p-1" />
          <span className="min-w-0"><span className="line-clamp-2 wrap-anywhere text-sm font-semibold">{p.name}</span><span className="mt-1.5 block font-bold tabular-nums text-primary">{formatCents(p.price_cents)}</span></span>
        </Link>
      </li>)}</ul>
    </section>}
  </div>;
}
