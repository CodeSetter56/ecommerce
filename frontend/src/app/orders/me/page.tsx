"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { fetchAllPages, orderApi, productApi } from "@/api/client";
import { useAuth } from "@/auth/AuthProvider";
import { EmptyState, ErrorMessage, PageFrame, PageHeading, PageSkeleton } from "@/components/page-ui";
import { OrderCard } from "@/components/order-card";
import { Pagination } from "@/components/pagination";

const PAGE_SIZE = 20;

export default function MyOrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const [page, setPage] = useState(1);
  const ordersQuery = useQuery({ queryKey: ["orders", "me", user?.id, page], queryFn: () => orderApi.mine({ page, limit: PAGE_SIZE }), enabled: !!user });
  const { data: products } = useQuery({ queryKey: ["products", "all"], queryFn: () => fetchAllPages((p, l) => productApi.list({ page: p, limit: l })) });
  const byId = new Map((products ?? []).map((p) => [p.id, p]));
  const router = useRouter();
  useEffect(() => { if (!authLoading && !user) router.replace("/login"); }, [authLoading, user, router]);
  if (authLoading) return <PageSkeleton title="My orders"/>;
  if (!user) return <PageFrame><PageHeading title="My orders"/><EmptyState locked title="Sign in to see your orders" description="You must be signed in to see your orders." href="/login" action="Log in"/></PageFrame>;
  if (ordersQuery.isLoading) return <PageSkeleton title="My orders"/>;
  if (ordersQuery.error || !ordersQuery.data) return <PageFrame><PageHeading title="My orders"/><ErrorMessage message="Could not load your orders." retry={() => void ordersQuery.refetch()}/></PageFrame>;
  const { items, total } = ordersQuery.data;
  return <PageFrame><PageHeading title="My orders" description={total ? `${total} ${total === 1 ? "order" : "orders"}` : undefined}/>
    {items.length === 0 ? <EmptyState title="You have no orders yet." href="/" action="Back to products"/> : <ul className="grid gap-4 lg:grid-cols-2">{items.map((order) => <OrderCard key={order.id} order={order} productName={(id) => byId.get(id)?.name ?? `Product #${id}`}/>)}</ul>}
    <Pagination page={page} count={Math.max(1, Math.ceil(total / PAGE_SIZE))} onChange={setPage}/>
  </PageFrame>;
}
