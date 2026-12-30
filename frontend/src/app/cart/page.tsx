"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { productApi } from "@/api/client";
import { useCart } from "@/cart/CartProvider";
import { Button } from "@/components/ui/button";
import { formatCents } from "@/lib/format";

export default function CartPage() {
  const { hydrated, lines, setQty, remove } = useCart();
  const { data: products } = useQuery({ queryKey: ["products"], queryFn: productApi.list });
  const byId = new Map((products ?? []).map((p) => [p.id, p]));

  if (!hydrated) return <div className="mx-auto w-full max-w-3xl px-4 py-8" />;

  if (lines.length === 0) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-8">
        <h1 className="text-2xl font-semibold tracking-tight">Cart</h1>
        <p className="mt-4 text-muted-foreground">Your cart is empty.</p>
        <Link href="/" className="mt-4 inline-block text-sm hover:underline">
          ← Back to products
        </Link>
      </div>
    );
  }

  const total = lines.reduce(
    (sum, line) => sum + (byId.get(line.product_id)?.price_cents ?? 0) * line.qty,
    0,
  );

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">Cart</h1>
      <ul className="mt-6 divide-y border-y">
        {lines.map((line) => {
          const product = byId.get(line.product_id);
          return (
            <li key={line.product_id} className="flex items-center gap-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{product?.name ?? "(unavailable)"}</p>
                {product && (
  <p
    className="text-sm text-muted-foreground"
    aria-label={`${product.name} unit price`}
  >
    {formatCents(product.price_cents)}
  </p>
)}
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="icon" aria-label={`Decrease ${product?.name ?? "item"} quantity`} onClick={() => setQty(line.product_id, line.qty - 1, product?.stock_qty)}>
                  −
                </Button>
                <span className="w-8 text-center tabular-nums">{line.qty}</span>
                <Button variant="outline" size="icon" aria-label={`Increase ${product?.name ?? "item"} quantity`} onClick={() => setQty(line.product_id, line.qty + 1, product?.stock_qty)}>
                  +
                </Button>
              </div>
              <span
  className="w-24 text-right tabular-nums"
  aria-label={`${product?.name ?? "Item"} line total`}
>
  {formatCents((product?.price_cents ?? 0) * line.qty)}
</span>
              <button onClick={() => remove(line.product_id)} className="text-sm text-muted-foreground hover:text-destructive" aria-label={`Remove ${product?.name ?? "item"} from cart`}>
                Remove
              </button>
            </li>
          );
        })}
      </ul>
      <div className="mt-6 flex items-center justify-between">
        <span aria-label="Cart total" className="text-lg font-semibold tabular-nums">{formatCents(total)}</span>
        <Link href="/checkout">
          <Button>Checkout</Button>
        </Link>
      </div>
    </div>
  );
}
