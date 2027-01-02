"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, ShoppingBag, ShoppingCart, UserRound, LayoutDashboard, LogOut, LogIn, Package, Boxes, Plus, House, Search, Store } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/auth/AuthProvider";
import { useCart } from "@/cart/CartProvider";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { Sheet, SheetTrigger, SheetContent, SheetTitle, SheetDescription, SheetClose } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { NETWORK_ERROR } from "@/api/client";

const adminLinks = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Boxes },
  { href: "/admin/products/new", label: "Add product", icon: Plus },
  { href: "/admin/orders", label: "Orders", icon: Package },
];

function Brand() {
  return <Link href="/" className="flex min-h-11 shrink-0 items-center gap-2 text-lg font-bold tracking-tight sm:text-xl"><ShoppingBag className="size-6 text-primary" aria-hidden="true" />E-commerce</Link>;
}

function SearchForm({ className }: { className: string }) {
  const router = useRouter();
  return <form role="search" className={className} onSubmit={(e) => {
    e.preventDefault();
    const q = String(new FormData(e.currentTarget).get("q") ?? "").trim();
    router.push(q ? `/products?q=${encodeURIComponent(q)}` : "/products");
  }}>
    <label className="relative block">
      <span className="sr-only">Search products</span>
      <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
      <input name="q" type="search" placeholder="Search products…" className="min-h-11 w-full rounded-lg bg-muted pl-10 pr-3 text-base sm:text-sm" />
    </label>
  </form>;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const { user, loading, logout } = useAuth();
  const { lines, hydrated } = useCart();
  const router = useRouter();
  const pathname = usePathname();
  const count = hydrated ? lines.reduce((sum, item) => sum + item.qty, 0) : 0;
  const isAdmin = user?.role === "admin";
  const adminArea = isAdmin && pathname.startsWith("/admin");
  const active = (href: string) => href === "/" ? pathname === "/" || pathname.startsWith("/products/") : href === "/admin/orders" ? pathname === href || pathname.startsWith(href + "/") : pathname === href;
  const current = (href: string) => active(href) ? "page" as const : undefined;

  async function handleLogout() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      const message = await logout();
      setOpen(false);
      toast.success(message);
      router.push("/");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : NETWORK_ERROR);
    } finally {
      setSigningOut(false);
    }
  }

  const adminNav = adminLinks.map(({ href, label, icon: Icon }) => <Link key={href} href={href} onClick={() => setOpen(false)} className="nav-link w-full" aria-current={current(href)}><Icon size={18} />{label}</Link>);

  const drawer = <Sheet open={open} onOpenChange={setOpen}>
    <SheetTrigger asChild><Button size="icon" variant="ghost" aria-label="Open menu" className="lg:hidden"><Menu className="size-5" /></Button></SheetTrigger>
    <SheetContent>
      <SheetTitle className="pt-2 pr-12 text-xl font-bold">E-commerce</SheetTitle>
      <SheetDescription className="mt-2 text-sm text-muted-foreground">Navigate the store</SheetDescription>
      <nav className="mt-8 flex flex-col gap-1" aria-label="Mobile navigation">
        <SheetClose asChild><Link href="/" className="nav-link" aria-current={current("/")}><House size={18} />Home</Link></SheetClose>
        <SheetClose asChild><Link href="/cart" className="nav-link" aria-current={current("/cart")}><ShoppingCart size={18} />Cart{count > 0 && <span className="ml-auto text-muted-foreground">{count}</span>}</Link></SheetClose>
        {user && <SheetClose asChild><Link href="/orders/me" className="nav-link" aria-current={current("/orders/me")}><Package size={18} />My orders</Link></SheetClose>}
        {isAdmin && <><div className="mt-6 border-t px-3 pt-4 text-sm font-semibold text-muted-foreground">Admin</div>{adminNav}</>}
        <div className="mt-5 border-t pt-5">
          {user ? <><p className="wrap-anywhere px-3 text-sm text-muted-foreground">Signed in as <strong className="text-foreground">{user.username}</strong> ({user.role})</p><Button variant="ghost" className="mt-2 w-full justify-start" disabled={signingOut} onClick={handleLogout}><LogOut />{signingOut ? "Signing out…" : "Log out"}</Button></> : !loading && <><SheetClose asChild><Link href="/login" className="nav-link"><LogIn size={18} />Log in</Link></SheetClose><SheetClose asChild><Link href="/register" className="nav-link"><UserRound size={18} />Register</Link></SheetClose></>}
        </div>
      </nav>
      <div className="mt-auto flex items-center justify-between border-t py-4 text-sm text-muted-foreground"><span>Appearance</span><ThemeToggle /></div>
    </SheetContent>
  </Sheet>;

  const account = !loading && <DropdownMenu>
    <DropdownMenuTrigger asChild><Button variant="ghost" size={adminArea ? "default" : "icon"} aria-label={user ? "Account menu" : "Account options"}><UserRound className="size-5" />{adminArea && <span className="hidden max-w-40 truncate sm:inline">{user.username}</span>}</Button></DropdownMenuTrigger>
    <DropdownMenuContent>
      {user ? <>
        <div className="max-w-64 px-3 py-3"><p className="wrap-anywhere font-semibold">{user.username}</p><p className="wrap-anywhere text-xs text-muted-foreground">{user.email} · {user.role}</p></div>
        <DropdownMenuSeparator className="my-1 border-t" />
        <DropdownMenuItem asChild><Link href="/orders/me"><Package className="size-4" />My orders</Link></DropdownMenuItem>
        {isAdmin && <DropdownMenuItem asChild><Link href="/admin"><LayoutDashboard className="size-4" />Admin</Link></DropdownMenuItem>}
        <DropdownMenuItem onSelect={handleLogout} disabled={signingOut}><LogOut className="size-4" />{signingOut ? "Signing out…" : "Log out"}</DropdownMenuItem>
      </> : <><DropdownMenuItem asChild><Link href="/login"><LogIn className="size-4" />Log in</Link></DropdownMenuItem><DropdownMenuItem asChild><Link href="/register"><UserRound className="size-4" />Register</Link></DropdownMenuItem></>}
    </DropdownMenuContent>
  </DropdownMenu>;

  const skip = <a href="#main-content" className="fixed left-4 top-2 z-[100] -translate-y-32 rounded-md bg-primary p-3 text-primary-foreground focus:translate-y-0">Skip to content</a>;
  const main = <main id="main-content" tabIndex={-1} className="min-w-0 flex-1 focus:outline-none">{children}</main>;

  if (adminArea) return <div className="flex min-h-dvh">
    {skip}
    <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r bg-card lg:flex">
      <div className="flex min-h-[72px] items-center px-5"><Brand /></div>
      <nav aria-label="Admin navigation" className="flex flex-col gap-1 p-3">{adminNav}</nav>
      <Link href="/" className="nav-link m-3 mt-auto"><Store size={18} />View store</Link>
    </aside>
    <div className="flex min-w-0 flex-1 flex-col">
      <header className="sticky top-0 z-40 flex min-h-[72px] items-center gap-2 border-b bg-card px-4 sm:px-8">
        {drawer}
        <span className="font-semibold">Admin</span>
        <div className="ml-auto flex items-center gap-2"><ThemeToggle />{account}</div>
      </header>
      <div className="flex flex-1 flex-col bg-muted/50">{main}</div>
    </div>
  </div>;

  return <div className="flex min-h-dvh flex-col">
    {skip}
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="site-container flex min-h-[72px] items-center gap-1 sm:gap-4">
        {drawer}
        <Brand />
        <SearchForm className="mx-4 hidden min-w-0 flex-1 md:block" />
        <nav className="ml-auto hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          <Link href="/" className="nav-link" aria-current={current("/")}>Home</Link>
          <Link href="/products" className="nav-link">Products</Link>
          {user && <Link href="/orders/me" className="nav-link" aria-current={current("/orders/me")}>Orders</Link>}
          {isAdmin && <Link href="/admin" className="nav-link">Admin</Link>}
        </nav>
        <div className="ml-auto flex items-center lg:ml-0">
          <div className="hidden sm:block"><ThemeToggle /></div>
          <div className="hidden sm:block">{account}</div>
          <Button asChild variant="ghost" size="icon" className="relative"><Link href="/cart" aria-label={`Cart${hydrated ? `, ${count} item${count === 1 ? "" : "s"}` : ""}`} aria-current={current("/cart")}><ShoppingCart className="size-5" />{count > 0 && <span className="absolute right-0 top-0 inline-flex min-w-5 items-center justify-center rounded-full bg-alert px-1 text-xs tabular-nums text-white">{count}</span>}</Link></Button>
        </div>
      </div>
      <SearchForm className="site-container pb-3 md:hidden" />
    </header>
    {main}
    <footer className="border-t bg-muted/60">
      <div className="site-container grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div><Brand /><p className="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">Browse products, manage your cart and track your orders.</p></div>
        <FooterColumn title="Shop" links={[["All products", "/products"], ["Cart", "/cart"]]} />
        <FooterColumn title="Account" links={user ? [["My orders", "/orders/me"]] : [["Log in", "/login"], ["Register", "/register"]]} />
        {isAdmin && <FooterColumn title="Admin" links={adminLinks.map((l) => [l.label, l.href])} />}
      </div>
    </footer>
  </div>;
}

function FooterColumn({ title, links }: { title: string; links: string[][] }) {
  return <nav aria-label={`${title} links`}>
    <h2 className="mb-1 font-semibold">{title}</h2>
    <ul>{links.map(([label, href]) => <li key={href}><Link href={href} className="inline-flex min-h-9 items-center text-sm text-muted-foreground hover:text-primary">{label}</Link></li>)}</ul>
  </nav>;
}
