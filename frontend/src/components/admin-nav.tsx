"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Plus, Package } from "lucide-react";
const links = [{ href: "/admin", name: "Dashboard", icon: LayoutDashboard }, { href: "/admin/products/new", name: "New product", icon: Plus }, { href: "/admin/orders", name: "Orders", icon: Package }];
export function AdminNav() {
  const pathname = usePathname();
  return <nav className="mb-7 flex flex-wrap gap-1 rounded-lg border bg-card p-1.5" aria-label="Admin navigation">
    {links.map(({ href, name, icon: Icon }) => <Link key={href} href={href} className="nav-link" aria-current={pathname === href || (href === "/admin/orders" && pathname?.startsWith(href + "/")) ? "page" : undefined}><Icon className="size-4"/>{name}</Link>)}
  </nav>;
}
