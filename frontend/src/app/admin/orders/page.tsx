"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchAllPages, orderApi, productApi } from "@/api/client";
import { useAuth } from "@/auth/AuthProvider";
import { AccessDenied, EmptyState, ErrorMessage, PageFrame, PageHeading, PageSkeleton, OrderBadge } from "@/components/page-ui";
import Link from "next/link";
import { formatCents } from "@/lib/format";
import { Pagination } from "@/components/pagination";

const PAGE_SIZE = 20;

export default function AdminOrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const isAdmin = user?.role === "admin";
  const [page, setPage] = useState(1);
  const query = useQuery({ queryKey: ["orders", "all", user?.id, page], queryFn: () => orderApi.listAll({ page, limit: PAGE_SIZE }), enabled: !!isAdmin });
  const { data: products } = useQuery({ queryKey: ["products", "all"], queryFn: () => fetchAllPages((p, l) => productApi.list({ page: p, limit: l })) });
  const byId = new Map((products ?? []).map((p) => [p.id, p]));
  if (authLoading) return <PageSkeleton title="Orders"/>;
  if (!user || !isAdmin) return <AccessDenied title="Orders"/>;
  if (query.isLoading) return <PageSkeleton title="Orders"/>;
  if (query.error || !query.data) return <PageFrame><PageHeading title="Orders"/><ErrorMessage message="Could not load orders." retry={() => void query.refetch()}/></PageFrame>;
  const { items, total } = query.data;
  return <PageFrame><PageHeading title="Orders" description={`${total} ${total === 1 ? "order" : "orders"}`}/>
    {items.length === 0 ? <EmptyState title="No orders yet."/> : <div className="panel relative overflow-x-auto"><table className="data-table min-w-[640px]">
      <thead><tr><th scope="col">Order</th><th scope="col">Items</th><th scope="col">Buyer</th><th scope="col">Total</th><th scope="col">Status</th></tr></thead>
      <tbody>{items.map((order) => <tr key={order.id}>
        <td><Link href={`/admin/orders/${order.id}`} className="inline-flex min-h-11 items-center whitespace-nowrap font-semibold text-primary hover:underline">Order #{order.id}</Link></td>
        <td className="max-w-72 wrap-anywhere">{order.items.map((item) => `${byId.get(item.product_id)?.name ?? `Product #${item.product_id}`} × ${item.qty}`).join(", ")}</td>
        <td className="max-w-44 wrap-anywhere text-muted-foreground">{order.user_id}</td>
        <td className="font-medium tabular-nums">{formatCents(order.total_cents)}</td>
        <td><OrderBadge status={order.status}/></td>
      </tr>)}</tbody>
    </table></div>}
    <Pagination page={page} count={Math.max(1, Math.ceil(total / PAGE_SIZE))} onChange={setPage}/>
  </PageFrame>;
}
