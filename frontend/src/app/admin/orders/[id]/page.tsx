"use client";
import { Suspense } from "react";
import { useParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { LoaderCircle } from "lucide-react";
import { orderApi, productApi } from "@/api/client";
import type { OrderStatus, StatusChange } from "@/api/types";
import { useAuth } from "@/auth/AuthProvider";
import { formatCents } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { AccessDenied, BackLink, ErrorMessage, PageFrame, PageHeading, PageSkeleton, OrderBadge } from "@/components/page-ui";
import { AdminNav } from "@/components/admin-nav";
const ACTIONS: Partial<Record<OrderStatus, { label: string; to: StatusChange["status"]; variant?: "destructive" }[]>> = {
  pending: [{ label: "Mark as paid", to: "paid" }, { label: "Cancel order", to: "cancelled", variant: "destructive" }],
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
  const query = useQuery({ queryKey: ["orders", "all", user?.id, orderId], queryFn: () => orderApi.get(orderId), enabled: isAdmin && validId });
  const { data: products } = useQuery({ queryKey: ["products"], queryFn: productApi.list });
  const byId = new Map((products ?? []).map((p) => [p.id, p]));
  const mutation = useMutation({
    mutationFn: (status: StatusChange["status"]) => orderApi.changeStatus(orderId, status),
    onSuccess: () => { void queryClient.invalidateQueries({ queryKey: ["orders"] }); toast.success("Order status updated"); },
    onError: (error) => toast.error(error.message),
  });
  if (authLoading) return <PageSkeleton title="Order"/>;
  if (!user || !isAdmin) return <AccessDenied title="Order"/>;
  if (!validId) return <PageFrame><AdminNav/><BackLink href="/admin/orders">Back to orders</BackLink><PageHeading title="Order not found" description="Invalid order id."/></PageFrame>;
  if (query.isLoading) return <PageSkeleton title="Order"/>;
  if (query.error || !query.data) return <PageFrame><AdminNav/><BackLink href="/admin/orders">Back to orders</BackLink><PageHeading title="Order"/><ErrorMessage message="Could not load order." retry={() => void query.refetch()}/></PageFrame>;
  const order = query.data;
  const actions = ACTIONS[order.status] ?? [];
  return <PageFrame>
    <AdminNav/><BackLink href="/admin/orders">Back to orders</BackLink>
    <PageHeading title={`Order #${order.id}`}><OrderBadge status={order.status}/></PageHeading>
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,360px)]">
      <section className="panel p-5 sm:p-7"><h2 className="font-serif text-2xl font-medium">Items</h2><p className="mt-2 text-sm text-muted-foreground">{order.items.length} line item(s)</p>
        <ul className="mt-5 divide-y border-t">{order.items.map((item, index) => <li key={`${item.product_id}-${index}`} className="flex flex-wrap items-baseline justify-between gap-3 py-4"><span className="min-w-20 flex-1 wrap-anywhere">{byId.get(item.product_id)?.name ?? `Product #${item.product_id}`} <span className="text-muted-foreground">× {item.qty}</span></span><span className="wrap-anywhere font-medium tabular-nums">{formatCents(item.unit_price_cents * item.qty)}</span></li>)}</ul>
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-t pt-5"><span className="font-medium">Total</span><span className="wrap-anywhere text-xl font-semibold tabular-nums">{formatCents(order.total_cents)}</span></div>
      </section>
      <aside className="panel grid gap-5 p-6 lg:sticky lg:top-24">
        <h2 className="font-serif text-2xl font-medium">Order status</h2><OrderBadge status={order.status}/>
        <div className="border-y py-4"><p className="text-sm text-muted-foreground">Buyer</p><p className="mt-2 wrap-anywhere text-sm font-medium">{order.user_id}</p></div>
        {mutation.error && <p role="alert" className="field-error">{mutation.error.message}</p>}
        {actions.length > 0 ? <div className="grid gap-3">{actions.map((action) => <Button key={action.to} variant={action.variant ?? "default"} disabled={mutation.isPending} onClick={() => mutation.mutate(action.to)}>{mutation.isPending ? <><LoaderCircle className="animate-spin"/>Updating…</> : action.label}</Button>)}</div> : <p className="text-sm text-muted-foreground">This order is closed — no further actions.</p>}
      </aside>
    </div>
  </PageFrame>;
}
export default function AdminOrderPage() {
  return <Suspense fallback={<PageSkeleton title="Order"/>}><AdminOrderContent/></Suspense>;
}
