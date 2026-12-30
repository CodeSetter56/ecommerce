"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { userApi } from "@/api/client";
import type { UserOut } from "@/api/types";
import { useAuth } from "@/auth/AuthProvider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const isAdmin = user?.role === "admin";
  const { data: users, isLoading, error } = useQuery({
    queryKey: ["users"],
    queryFn: userApi.list,
    enabled: !!isAdmin,
  });

  if (authLoading) return <p className="mx-auto w-full max-w-3xl px-4 py-8 text-muted-foreground">Loading…</p>;

  if (!user || !isAdmin) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-8">
        <h1 className="text-2xl font-semibold tracking-tight">Admin dashboard</h1>
        <p className="mt-4 text-muted-foreground">This page is only available to admins.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">Admin dashboard</h1>
      <p className="mt-1 text-sm text-muted-foreground">All registered users.</p>

      {isLoading && <p className="mt-6 text-muted-foreground">Loading…</p>}
      {error && (
        <p role="alert" className="mt-6 text-destructive">
          Could not load users.
        </p>
      )}

      {!isLoading && !error && users && (
        <>
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Users</CardTitle>
              <CardDescription>{users.length} registered</CardDescription>
            </CardHeader>
            <CardContent>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-xs uppercase tracking-wide text-muted-foreground">
                    <th className="pb-2 pr-4 font-medium">Username</th>
                    <th className="pb-2 pr-4 font-medium">Email</th>
                    <th className="pb-2 font-medium">Role</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <UserRow key={u.id} user={u} />
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>

          <div className="mt-6 flex gap-4 text-sm">
            <Link href="/admin/products/new" className="hover:underline">
              New product
            </Link>
            <Link href="/admin/orders" className="hover:underline">
              Orders
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

function UserRow({ user }: { user: UserOut }) {
  return (
    <tr className="border-b last:border-0">
      <td className="py-2 pr-4 font-medium">{user.username}</td>
      <td className="py-2 pr-4 text-muted-foreground">{user.email}</td>
      <td className="py-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{user.role}</span>
      </td>
    </tr>
  );
}
