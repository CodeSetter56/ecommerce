"use client";
import { useQuery } from "@tanstack/react-query";
import { orderApi, productApi } from "@/api/client";
import { useAuth } from "@/auth/AuthProvider";
import { AccessDenied, EmptyState, ErrorMessage, PageFrame, PageHeading, PageSkeleton } from "@/components/page-ui";
import { OrderCard } from "@/components/order-card";
import { AdminNav } from "@/components/admin-nav";
export default function AdminOrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const isAdmin = user?.role === "admin";
  const query = useQuery({ queryKey: ["orders", "all", user?.id], queryFn: orderApi.listAll, enabled: !!isAdmin });
  const { data: products } = useQuery({ queryKey: ["products"], queryFn: productApi.list });
  const byId = new Map((products ?? []).map((p) => [p.id, p]));
  if (authLoading) return <PageSkeleton title="Orders"/>;
  if (!user || !isAdmin) return <AccessDenied title="Orders"/>;
  if (query.isLoading) return <PageSkeleton title="Orders"/>;
  if (query.error || !query.data) return <PageFrame><AdminNav/><PageHeading title="Orders"/><ErrorMessage message="Could not load orders." retry={() => void query.refetch()}/></PageFrame>;
  const orders = query.data;
  return <PageFrame><AdminNav/><PageHeading title="Orders" description={`${orders.length} ${orders.length === 1 ? "order" : "orders"}`}/>
    {orders.length === 0 ? <EmptyState title="No orders yet."/> : <ul className="grid gap-4 lg:grid-cols-2">{orders.map((order) => <OrderCard key={order.id} order={order} productName={(id) => byId.get(id)?.name ?? `Product #${id}`} admin/>)}</ul>}
  </PageFrame>;
}
