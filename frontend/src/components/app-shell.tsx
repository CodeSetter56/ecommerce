"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useAuth } from "@/auth/AuthProvider";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";

/**
 * App shell: sticky header with hamburger + theme toggle, and a left sidebar
 * drawer (nav links). Client component because it tracks open state and auth.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  async function handleLogout() {
    await logout();
    setOpen(false);
    router.push("/");
  }

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-40 flex h-14 items-center gap-2 border-b bg-background/80 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <Button variant="ghost" size="icon" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((v) => !v)}>
          {open ? <X /> : <Menu />}
        </Button>
        <Link href="/" className="font-semibold">
          E-commerce
        </Link>
        <div className="ml-auto">
          <ThemeToggle />
        </div>
      </header>

      {/* Left sidebar drawer */}
      <aside
        aria-hidden={!open}
        className={`fixed inset-y-0 left-0 z-30 w-64 border-r bg-sidebar p-4 pt-20 text-sidebar-foreground transition-transform duration-200 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <nav className="flex flex-col gap-1">
          <Link href="/" onClick={() => setOpen(false)} className="rounded-md px-3 py-2 text-sm hover:bg-sidebar-accent hover:text-sidebar-accent-foreground">
            Home
          </Link>
          <Link href="/cart" onClick={() => setOpen(false)} className="rounded-md px-3 py-2 text-sm hover:bg-sidebar-accent hover:text-sidebar-accent-foreground">
            Cart
          </Link>
          {user && (
            <Link href="/orders/me" onClick={() => setOpen(false)} className="rounded-md px-3 py-2 text-sm hover:bg-sidebar-accent hover:text-sidebar-accent-foreground">
              My orders
            </Link>
          )}
          {user?.role === "admin" && (
            <>
              <div className="mt-4 border-t pt-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Admin</div>
              <Link href="/admin" onClick={() => setOpen(false)} className="rounded-md px-3 py-2 text-sm hover:bg-sidebar-accent hover:text-sidebar-accent-foreground">
                Dashboard
              </Link>
              <Link href="/admin/products/new" onClick={() => setOpen(false)} className="rounded-md px-3 py-2 text-sm hover:bg-sidebar-accent hover:text-sidebar-accent-foreground">
                New product
              </Link>
              <Link href="/admin/orders" onClick={() => setOpen(false)} className="rounded-md px-3 py-2 text-sm hover:bg-sidebar-accent hover:text-sidebar-accent-foreground">
                Orders
              </Link>
            </>
          )}
          {user ? (
            <>
              <div className="mt-4 border-t pt-4 text-xs text-muted-foreground">
                Signed in as <span className="font-medium">{user.username}</span> ({user.role})
              </div>
              <button onClick={handleLogout} className="rounded-md px-3 py-2 text-left text-sm hover:bg-sidebar-accent hover:text-sidebar-accent-foreground">
                Log out
              </button>
            </>
          ) : (
            !loading && (
              <Link href="/login" onClick={() => setOpen(false)} className="rounded-md px-3 py-2 text-sm hover:bg-sidebar-accent hover:text-sidebar-accent-foreground">
                Log in
              </Link>
            )
          )}
        </nav>
      </aside>

      {/* Backdrop while the drawer is open */}
      {open && <div className="fixed inset-0 z-20 bg-black/40" onClick={() => setOpen(false)} aria-hidden />}

      <main className="min-h-[calc(100dvh-3.5rem)]">{children}</main>
    </div>
  );
}
