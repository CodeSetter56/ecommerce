"use client";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import type { ProductOut } from "@/api/types";
import { useCart } from "@/cart/CartProvider";
import { formatCents } from "@/lib/format";
import { StockBadge } from "@/components/page-ui";
import { Button } from "@/components/ui/button";
import { ProductImage } from "@/components/product-image";

export function ProductCard({ product }: { product: ProductOut }) {
  const { add, lines, hydrated } = useCart();
  const inCart = lines.find((line) => line.product_id === product.id)?.qty ?? 0;
  const unavailable = product.stock_qty <= 0;
  const maxed = !unavailable && inCart >= product.stock_qty;
  function quickAdd() {
    add(product.id, product.stock_qty);
    toast.success("Added to cart");
  }
  return <article className="group relative flex min-w-0 flex-col rounded-xl bg-tile p-4 transition-shadow hover:shadow-[0_12px_28px_-18px_#14162b80]">
    <div><StockBadge stock={product.stock_qty} /></div>
    <ProductImage product={product} className="my-3 h-44 w-full" />
    <div className="mt-auto flex items-end justify-between gap-3">
      <div className="min-w-0">
        <h3 className="wrap-anywhere font-semibold leading-snug"><Link href={`/products/${product.id}`} className="after:absolute after:inset-0 after:rounded-xl">{product.name}</Link></h3>
        {product.description && <p className="mt-1 line-clamp-2 wrap-anywhere text-sm leading-relaxed text-muted-foreground">{product.description}</p>}
        <p className="mt-2 font-bold tabular-nums">{formatCents(product.price_cents)}</p>
      </div>
      <Button size="icon" variant="ghost" className="relative z-10 shrink-0 rounded-full bg-card shadow-sm" disabled={!hydrated || unavailable || maxed} onClick={quickAdd}
        aria-label={unavailable ? `${product.name} is out of stock` : maxed ? `All available ${product.name} are in your cart` : `Add ${product.name} to cart`}><ShoppingBag /></Button>
    </div>
  </article>;
}
