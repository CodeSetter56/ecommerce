"use client";
import Link from "next/link";
import { Minus, Plus, Trash2, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/cart/CartProvider";
import { useCartCatalog } from "@/cart/use-cart-catalog";
import { Button } from "@/components/ui/button";
import { BackLink, EmptyState, ErrorMessage, PageFrame, PageHeading, PageSkeleton } from "@/components/page-ui";
import { formatCents } from "@/lib/format";

export default function CartPage() {
  const { hydrated, lines, setQty, remove } = useCart();
  const catalog = useCartCatalog(lines);
  if (!hydrated) return <PageSkeleton title="Cart"/>;
  if (lines.length === 0) return <PageFrame><PageHeading title="Cart"/><EmptyState title="Your cart is empty." description="Browse the catalogue to find something you need." href="/" action="Back to products"/></PageFrame>;
  if (catalog.isPending) return <PageSkeleton title="Cart"/>;
  return <PageFrame>
    <BackLink href="/">Back to products</BackLink>
    <PageHeading title="Cart" description={`${lines.reduce((sum, line) => sum + line.qty, 0)} item(s) in your cart`}/>
    {catalog.isError && <div className="mb-5"><ErrorMessage message="Could not load product prices. Try again to review your total." retry={() => void catalog.refetch()}/></div>}
    {!catalog.isError && catalog.missing && <div className="mb-5"><ErrorMessage message="One or more products are unavailable. Remove unavailable items before checking out." retry={() => void catalog.refetch()}/></div>}
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)] xl:grid-cols-[minmax(0,1fr)_minmax(0,380px)]">
      <section className="panel p-4 sm:p-6" aria-label="Cart items">
        <ul className="divide-y">
          {lines.map((line) => {
            const product = catalog.byId.get(line.product_id);
            const label = product?.name ?? "item";
            const known = catalog.isSuccess && product;
            return <li key={line.product_id} className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-3 py-5 first:pt-0 last:pb-0 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:gap-x-4">
              <div className="min-w-0"><p className="wrap-anywhere font-serif text-xl font-medium leading-tight">{product?.name ?? "(unavailable)"}</p>{known ? <p className="mt-2 wrap-anywhere text-sm text-muted-foreground" aria-label={`${product.name} unit price`}>{formatCents(product.price_cents)}</p> : <p className="mt-2 text-sm text-muted-foreground">Price unavailable</p>}</div>
              <span className="justify-self-end wrap-anywhere text-right font-semibold tabular-nums sm:col-start-3" aria-label={`${product?.name ?? "Item"} line total`}>{known ? formatCents(product.price_cents * line.qty) : "—"}</span>
              <div className="flex min-w-0 items-center gap-1 sm:col-start-2 sm:row-start-1 sm:gap-2">
                <Button variant="outline" size="icon" aria-label={`Decrease ${label} quantity`} onClick={() => setQty(line.product_id, line.qty - 1, product?.stock_qty)}><Minus/></Button>
                <span className="min-w-6 text-center text-sm tabular-nums" aria-live="polite">{line.qty}</span>
                <Button variant="outline" size="icon" aria-label={`Increase ${label} quantity`} disabled={!!product && line.qty === product.stock_qty} onClick={() => setQty(line.product_id, line.qty + 1, product?.stock_qty)}><Plus/></Button>
              </div>
              <Button variant="ghost" className="justify-self-end px-2 text-muted-foreground hover:text-destructive sm:col-start-3" aria-label={`Remove ${label} from cart`} onClick={() => { remove(line.product_id); toast.success("Removed from cart"); }}><Trash2/>Remove</Button>
            </li>;
          })}
        </ul>
      </section>
      <aside className="panel grid gap-5 p-6 lg:sticky lg:top-24" aria-labelledby="cart-summary-title">
        <h2 id="cart-summary-title" className="font-serif text-2xl font-medium">Order summary</h2>
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-t pt-5"><span className="font-medium">Total</span><span aria-label="Cart total" className="wrap-anywhere text-2xl font-semibold tabular-nums">{catalog.total === null ? "Unavailable" : formatCents(catalog.total)}</span></div>
        {catalog.priced ? <Button asChild size="lg"><Link href="/checkout">Checkout <ArrowRight/></Link></Button> : <Button size="lg" disabled>Checkout <ArrowRight/></Button>}
        <Link href="/" className="text-link justify-center">Continue shopping</Link>
      </aside>
    </div>
  </PageFrame>;
}
