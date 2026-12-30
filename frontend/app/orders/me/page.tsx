"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { orderApi, productApi } from "@/api/client";
import { useAuth } from "@/auth/AuthProvider";
import { EmptyState, ErrorMessage, PageFrame, PageHeading, PageSkeleton } from "@/components/page-ui";
import { OrderCard } from "@/components/order-card";
export default function MyOrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const ordersQuery = useQuery({ queryKey: ["orders", "me", user?.id], queryFn: orderApi.mine, enabled: !!user });
  const { data: products } = useQuery({ queryKey: ["products"], queryFn: productApi.list });
  const byId = new Map((products ?? []).map((p) => [p.id, p]));
  const router = useRouter();
  useEffect(() => { if (!authLoading && !user) router.replace("/login"); }, [authLoading, user, router]);
  if (authLoading) return <PageSkeleton title="My orders"/>;
  if (!user) return <PageFrame><PageHeading title="My orders"/><EmptyState locked title="Sign in to see your orders" description="You must be signed in to see your orders." href="/login" action="Log in"/></PageFrame>;
  if (ordersQuery.isLoading) return <PageSkeleton title="My orders"/>;
  if (ordersQuery.error || !ordersQuery.data) return <PageFrame><PageHeading title="My orders"/><ErrorMessage message="Could not load your orders." retry={() => void ordersQuery.refetch()}/></PageFrame>;
  const orders = ordersQuery.data;
  return <PageFrame><PageHeading title="My orders" description={orders.length ? `${orders.length} ${orders.length === 1 ? "order" : "orders"}` : undefined}/>
    {orders.length === 0 ? <EmptyState title="You have no orders yet." href="/" action="Back to products"/> : <ul className="grid gap-4 lg:grid-cols-2">{orders.map((order) => <OrderCard key={order.id} order={order} productName={(id) => byId.get(id)?.name ?? `Product #${id}`}/>)}</ul>}
  </PageFrame>;
}
