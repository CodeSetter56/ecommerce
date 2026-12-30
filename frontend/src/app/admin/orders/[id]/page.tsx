"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { orderApi, productApi } from "@/api/client";
import type { OrderStatus, StatusChange } from "@/api/types";
import { useAuth } from "@/auth/AuthProvider";
import { formatCents } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

/** Admin actions available per order status; terminal states have none. */
const ACTIONS: Partial<Record<OrderStatus, { label: string; to: StatusChange["status"]; variant?: "outline" }[]>> = {
  pending: [
    { label: "Mark as paid", to: "paid" },
    { label: "Cancel order", to: "cancelled", variant: "outline" },
  ],
  paid: [{ label: "Mark as shipped", to: "shipped" }],
  shipped: [{ label: "Mark as delivered", to: "delivered" }],
};

function AdminOrderContent() {
  const { user, loading: authLoading } = useAuth();
  const isAdmin = user?.role === "admin";
  const queryClient = useQueryClient();

  const params = useParams<{ id: string | string[] }>();
  const rawId = Array.isArray(params.id) ? params.id[0] : params.id;
  const orderId = Number(rawId);
  const validId = Number.isInteger(orderId) && orderId > 0;

  const { data: order, isLoading, error } = useQuery({
    queryKey: ["orders", "all", orderId],
    queryFn: () => orderApi.get(orderId),
    enabled: isAdmin && validId,
  });
  const { data: products } = useQuery({ queryKey: ["products"], queryFn: productApi.list });
  const byId = new Map((products ?? []).map((p) => [p.id, p]));

  const mutation = useMutation({
    mutationFn: (status: StatusChange["status"]) => orderApi.changeStatus(orderId, status),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });

  if (authLoading) return <p className="mx-auto w-full max-w-3xl px-4 py-8 text-muted-foreground">Loading…</p>;

  if (!user || !isAdmin) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-8">
        <h1 className="text-2xl font-semibold tracking-tight">Order</h1>
        <p className="mt-4 text-muted-foreground">This page is only available to admins.</p>
      </div>
    );
  }

  if (!validId) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-8">
        <h1 className="text-2xl font-semibold tracking-tight">Order not found</h1>
        <p className="mt-4 text-muted-foreground">Invalid order id.</p>
      </div>
    );
  }

  if (isLoading) return <p className="mx-auto w-full max-w-3xl px-4 py-8 text-muted-foreground">Loading…</p>;
  if (error || !order) {
    return (
      <p className="mx-auto w-full max-w-3xl px-4 py-8 text-destructive" role="alert">
        Could not load order.
      </p>
    );
  }

  const actions = ACTIONS[order.status] ?? [];

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">Order #{order.id}</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Buyer {order.user_id} ·{" "}
        <span className="font-semibold uppercase tracking-wide">{order.status}</span>
      </p>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Items</CardTitle>
          <CardDescription>{order.items.length} line item(s)</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm">
            {order.items.map((item) => (
              <li key={item.product_id} className="flex justify-between gap-4">
                <span className="min-w-0 truncate">
                  {byId.get(item.product_id)?.name ?? `Product #${item.product_id}`} × {item.qty}
                </span>
                <span className="tabular-nums">{formatCents(item.unit_price_cents * item.qty)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-right font-semibold tabular-nums">Total: {formatCents(order.total_cents)}</p>

          {mutation.error && (
            <p role="alert" className="mt-4 text-sm text-destructive">
              {mutation.error.message}
            </p>
          )}

          {actions.length > 0 ? (
            <div className="mt-6 flex gap-2">
              {actions.map((action) => (
                <Button
                  key={action.to}
                  variant={action.variant ?? "default"}
                  disabled={mutation.isPending}
                  onClick={() => mutation.mutate(action.to)}
                >
                  {mutation.isPending ? "Updating…" : action.label}
                </Button>
              ))}
            </div>
          ) : (
            <p className="mt-6 text-sm text-muted-foreground">This order is closed — no further actions.</p>
          )}
        </CardContent>
      </Card>

      <Link href="/admin/orders" className="mt-4 inline-block text-sm hover:underline">
        Back to orders
      </Link>
    </div>
  );
}

export default function AdminOrderPage() {
  return (
    <Suspense fallback={<p className="mx-auto w-full max-w-3xl px-4 py-8 text-muted-foreground">Loading…</p>}>
      <AdminOrderContent />
    </Suspense>
  );
}
