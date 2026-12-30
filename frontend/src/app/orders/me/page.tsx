"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { orderApi, productApi } from "@/api/client";
import type { OrderOut } from "@/api/types";
import { useAuth } from "@/auth/AuthProvider";
import { formatCents } from "@/lib/format";

export default function MyOrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const { data: orders, isLoading, error } = useQuery({
    queryKey: ["orders", "me"],
    queryFn: orderApi.mine,
    enabled: !!user,
  });
  const { data: products } = useQuery({ queryKey: ["products"], queryFn: productApi.list });
  const byId = new Map((products ?? []).map((p) => [p.id, p]));
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user) router.replace("/login");
  }, [authLoading, user, router]);

  if (authLoading) {return <div className="mx-auto w-full max-w-3xl px-4 py-8" />;}

  if (!user) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-8">
        <h1 className="text-2xl font-semibold tracking-tight">My orders</h1>
        <p className="mt-4 text-muted-foreground">You must be signed in to see your orders.</p>
        <Link href="/login" className="mt-4 inline-block text-sm hover:underline">
          Log in
        </Link>
      </div>
    );
  }

  if (isLoading) return <p className="mx-auto w-full max-w-3xl px-4 py-8 text-muted-foreground">Loading…</p>;
  if (error || !orders) {
    return (
      <p className="mx-auto w-full max-w-3xl px-4 py-8 text-destructive" role="alert">
        Could not load your orders.
      </p>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-8">
        <h1 className="text-2xl font-semibold tracking-tight">My orders</h1>
        <p className="mt-4 text-muted-foreground">You have no orders yet.</p>
        <Link href="/" className="mt-4 inline-block text-sm hover:underline">
          ← Back to products
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">My orders</h1>
      <ul className="mt-6 space-y-4">
        {orders.map((order) => (
          <OrderCard key={order.id} order={order} productName={(id) => byId.get(id)?.name ?? `Product #${id}`} />
        ))}
      </ul>
    </div>
  );
}

function OrderCard({ order, productName }: { order: OrderOut; productName: (id: number) => string }) {
  return (
    <li className="border p-4">
      <div className="flex items-center justify-between gap-4">
        <span className="font-medium">Order #{order.id}</span>
        <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{order.status}</span>
      </div>
      <ul className="mt-2 space-y-1 text-sm">
        {order.items.map((item) => (
          <li key={item.product_id} className="flex justify-between gap-4">
            <span className="min-w-0 truncate">
              {productName(item.product_id)} × {item.qty}
            </span>
            <span className="tabular-nums">{formatCents(item.unit_price_cents * item.qty)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-right font-semibold tabular-nums">{formatCents(order.total_cents)}</p>
    </li>
  );
}
