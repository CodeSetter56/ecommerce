import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { CatalogFailure } from "@/components/catalog-error";
import { BackLink, PageFrame, PageHeading, StockBadge } from "@/components/page-ui";
import { formatCents } from "@/lib/format";
import { getProduct } from "@/lib/products";
import type { ProductOut } from "@/api/types";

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
  return <PageFrame>
    <BackLink href="/">All products</BackLink>
    <div className="grid items-start gap-6 lg:grid-cols-[1.35fr_1fr] lg:gap-10">
      <article className="panel min-w-0 px-6 py-9 sm:p-10 lg:p-12">
        <StockBadge stock={product.stock_qty}/>
        <h1 className="page-title mt-7">{product.name}</h1>
        {product.description && <section className="mt-8 border-t pt-6"><h2 className="font-serif text-2xl font-medium">Product details</h2><p className="mt-4 whitespace-pre-line wrap-anywhere text-base leading-8 text-muted-foreground">{product.description}</p></section>}
      </article>
      <aside className="panel p-6 sm:p-8 lg:sticky lg:top-24">
        <h2 className="font-serif text-2xl font-medium">Purchase</h2>
        <p className="mt-4 wrap-anywhere text-4xl font-semibold tabular-nums tracking-tight">{formatCents(product.price_cents)}</p>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t py-5"><span className="text-sm font-medium">Availability</span><StockBadge stock={product.stock_qty}/></div>
        <AddToCartButton productId={product.id} stock={product.stock_qty}/>
      </aside>
    </div>
  </PageFrame>;
}
