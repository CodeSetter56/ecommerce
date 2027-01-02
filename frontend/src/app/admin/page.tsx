"use client";
import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Plus, Package, Users } from "lucide-react";
import { userApi } from "@/api/client";
import { useAuth } from "@/auth/AuthProvider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AccessDenied, EmptyState, ErrorMessage, PageFrame, PageHeading, PageSkeleton } from "@/components/page-ui";
import { Pagination } from "@/components/pagination";

const PAGE_SIZE = 20;

export default function AdminDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const isAdmin = user?.role === "admin";
  const [page, setPage] = useState(1);
  const query = useQuery({ queryKey: ["users", user?.id, page], queryFn: () => userApi.list({ page, limit: PAGE_SIZE }), enabled: !!isAdmin });
  if (authLoading) return <PageSkeleton title="Admin dashboard"/>;
  if (!user || !isAdmin) return <AccessDenied title="Admin dashboard"/>;
  if (query.isLoading) return <PageSkeleton title="Admin dashboard"/>;
  const { items, total } = query.data ?? { items: [], total: 0 };
  return <PageFrame>
    <PageHeading title="Admin dashboard" description="All registered users."><div className="flex flex-wrap gap-2"><Button asChild variant="outline"><Link href="/admin/orders"><Package/>Orders</Link></Button><Button asChild><Link href="/admin/products/new"><Plus/>New product</Link></Button></div></PageHeading>
    {query.error || !query.data ? <ErrorMessage message="Could not load users." retry={() => void query.refetch()}/> : <section className="panel overflow-hidden" aria-labelledby="users-title">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b p-5 sm:p-7"><div className="flex items-center gap-3"><span className="flex size-11 items-center justify-center rounded-lg bg-secondary text-primary"><Users size={22}/></span><div><h2 id="users-title" className="text-xl font-bold">Users</h2><p className="text-sm text-muted-foreground">{total} registered</p></div></div></div>
      {items.length === 0 ? <div className="p-5"><EmptyState title="No registered users"/></div> : <>
        <table className="data-table hidden table-fixed md:table">
          <thead><tr><th scope="col" className="w-[30%]">Username</th><th scope="col" className="w-[50%]">Email</th><th scope="col" className="w-[20%]">Role</th></tr></thead>
          <tbody>{items.map((u) => <tr key={u.id}><td className="wrap-anywhere font-medium">{u.username}</td><td className="wrap-anywhere text-muted-foreground">{u.email}</td><td><Badge className={u.role === "admin" ? "bg-info-surface text-info" : "bg-secondary text-foreground"}>{u.role}</Badge></td></tr>)}</tbody>
        </table>
        <ul className="divide-y md:hidden">{items.map((u) => <li className="grid gap-2 p-5" key={u.id}><div className="flex flex-wrap items-start justify-between gap-2"><p className="min-w-0 wrap-anywhere font-semibold">{u.username}</p><Badge className={u.role === "admin" ? "bg-info-surface text-info" : "bg-secondary text-foreground"}>{u.role}</Badge></div><p className="wrap-anywhere text-sm text-muted-foreground">{u.email}</p></li>)}</ul>
      </>}
    </section>}
    <Pagination page={page} count={Math.max(1, Math.ceil(total / PAGE_SIZE))} onChange={setPage}/>
  </PageFrame>;
}
