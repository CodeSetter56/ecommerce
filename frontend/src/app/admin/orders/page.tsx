"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { orderApi, productApi } from "@/api/client";
import type { OrderOut } from "@/api/types";
import { useAuth } from "@/auth/AuthProvider";
import { formatCents } from "@/lib/format";

export default function AdminOrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const isAdmin = user?.role === "admin";
  const { data: orders, isLoading, error } = useQuery({
    queryKey: ["orders", "all"],
    queryFn: orderApi.listAll,
    enabled: !!isAdmin,
  });
  const { data: products } = useQuery({ queryKey: ["products"], queryFn: productApi.list });
  const byId = new Map((products ?? []).map((p) => [p.id, p]));

  if (authLoading || (!user && !error)) return <div className="mx-auto w-full max-w-3xl px-4 py-8" />;

  if (!user || !isAdmin) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-8">
        <h1 className="text-2xl font-semibold tracking-tight">Orders</h1>
        <p className="mt-4 text-muted-foreground">This page is only available to admins.</p>
      </div>
    );
  }

  if (isLoading) return <p className="mx-auto w-full max-w-3xl px-4 py-8 text-muted-foreground">Loading…</p>;
  if (error || !orders) {
    return (
      <p className="mx-auto w-full max-w-3xl px-4 py-8 text-destructive" role="alert">
        Could not load orders.
      </p>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-8">
        <h1 className="text-2xl font-semibold tracking-tight">Orders</h1>
        <p className="mt-4 text-muted-foreground">No orders yet.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">Orders</h1>
      <ul className="mt-6 space-y-4">
        {orders.map((order) => (
          <li key={order.id} className="border p-4">
            <div className="flex items-center justify-between gap-4">
              <Link href={`/admin/orders/${order.id}`} className="font-medium hover:underline">
                Order #{order.id}
              </Link>
              <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{order.status}</span>
            </div>
            <ul className="mt-2 space-y-1 text-sm">
              {order.items.map((item) => (
                <li key={item.product_id} className="flex justify-between gap-4">
                  <span className="min-w-0 truncate">{byId.get(item.product_id)?.name ?? `Product #${item.product_id}`} × {item.qty}</span>
                  <span className="tabular-nums">{formatCents(item.unit_price_cents * item.qty)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-right font-semibold tabular-nums">{formatCents(order.total_cents)}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
