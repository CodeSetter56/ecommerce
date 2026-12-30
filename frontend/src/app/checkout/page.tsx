"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ApiError, orderApi, productApi } from "@/api/client";
import { useAuth } from "@/auth/AuthProvider";
import { useCart } from "@/cart/CartProvider";
import { Button } from "@/components/ui/button";
import { formatCents } from "@/lib/format";

export default function CheckoutPage() {
  const { user, loading: authLoading } = useAuth();
  const { hydrated, lines, clear } = useCart();
  const router = useRouter();
  const { data: products } = useQuery({ queryKey: ["products"], queryFn: productApi.list });
  const byId = new Map((products ?? []).map((p) => [p.id, p]));

  const mutation = useMutation({
    mutationFn: () => orderApi.checkout({ items: lines.map((l) => ({ product_id: l.product_id, qty: l.qty })) }),
    onSuccess: () => {
      clear();
      router.push("/orders/me");
    },
  });

  useEffect(() => {
    if (!authLoading && !user) router.replace("/login");
  }, [authLoading, user, router]);

  if (authLoading || !hydrated) return <div className="mx-auto w-full max-w-3xl px-4 py-8" />;

  if (!user) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-8">
        <h1 className="text-2xl font-semibold tracking-tight">Checkout</h1>
        <p className="mt-4 text-muted-foreground">You must be signed in to check out.</p>
        <Link href="/login" className="mt-4 inline-block text-sm hover:underline">
          Log in
        </Link>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-8">
        <h1 className="text-2xl font-semibold tracking-tight">Checkout</h1>
        <p className="mt-4 text-muted-foreground">Your cart is empty — nothing to check out.</p>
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
  const error = mutation.error instanceof ApiError ? mutation.error.message : "Something went wrong. Try again.";

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">Checkout</h1>
      <ul className="mt-6 divide-y border-y">
        {lines.map((line) => (
          <li key={line.product_id} className="flex items-center justify-between gap-4 py-3">
            <span className="min-w-0 truncate">
              {byId.get(line.product_id)?.name ?? "(unavailable)"} × {line.qty}
            </span>
            <span className="tabular-nums">{formatCents((byId.get(line.product_id)?.price_cents ?? 0) * line.qty)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex items-center justify-between">
        <span className="text-lg font-semibold tabular-nums">{formatCents(total)}</span>
        <Button onClick={() => mutation.mutate()} disabled={mutation.isPending}>
          {mutation.isPending ? "Placing order…" : "Place order"}
        </Button>
      </div>
      {mutation.error && (
        <p className="mt-4 text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
