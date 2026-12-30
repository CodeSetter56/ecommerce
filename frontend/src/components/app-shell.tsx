"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowUpRight, Menu, ShoppingBag, UserRound, ChevronDown, LayoutDashboard, LogOut, LogIn, Package, Plus, House } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/auth/AuthProvider";
import { useCart } from "@/cart/CartProvider";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { Sheet, SheetTrigger, SheetContent, SheetTitle, SheetDescription, SheetClose } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";

const adminLinks = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products/new", label: "New product", icon: Plus },
  { href: "/admin/orders", label: "Orders", icon: Package },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const { user, loading, logout } = useAuth();
  const { lines, hydrated } = useCart();
  const router = useRouter();
  const pathname = usePathname();
  const count = hydrated ? lines.reduce((sum, item) => sum + item.qty, 0) : 0;
  const active = (href: string) => href === "/" ? pathname === "/" || pathname.startsWith("/products/") : href === "/admin/orders" ? pathname === href || pathname.startsWith(href + "/") : pathname === href;
  const current = (href: string) => active(href) ? "page" as const : undefined;

  async function handleLogout() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await logout();
      setOpen(false);
      toast.success("Signed out");
      router.push("/");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not sign out. Try again.");
    } finally {
      setSigningOut(false);
    }
  }

  return <div className="flex min-h-dvh flex-col">
    <a href="#main-content" className="fixed left-4 top-2 z-[100] -translate-y-32 rounded-md bg-primary p-3 text-primary-foreground focus:translate-y-0">Skip to content</a>
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur-sm">
      <div className="site-container flex min-h-[72px] items-center gap-2 sm:gap-4">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild><Button size="icon" variant="ghost" aria-label="Open menu" className="lg:hidden"><Menu className="size-5" /></Button></SheetTrigger>
          <SheetContent>
            <SheetTitle className="pt-2 pr-12 font-serif text-2xl font-semibold">E-commerce</SheetTitle>
            <SheetDescription className="mt-2 text-sm text-muted-foreground">Navigate the store</SheetDescription>
            <nav className="mt-8 flex flex-col gap-1" aria-label="Mobile navigation">
              <SheetClose asChild><Link href="/" className="nav-link" aria-current={current("/")}><House size={18} />Home</Link></SheetClose>
              <SheetClose asChild><Link href="/cart" className="nav-link" aria-current={current("/cart")}><ShoppingBag size={18} />Cart{count > 0 && <span className="ml-auto text-muted-foreground">{count}</span>}</Link></SheetClose>
              {user && <SheetClose asChild><Link href="/orders/me" className="nav-link" aria-current={current("/orders/me")}><Package size={18} />My orders</Link></SheetClose>}
              {user?.role === "admin" && <><div className="eyebrow mt-6 border-t px-3 pt-4">Admin</div>{adminLinks.map(({ href, label, icon: Icon }) => <SheetClose asChild key={href}><Link href={href} className="nav-link" aria-current={current(href)}><Icon size={18} />{label}</Link></SheetClose>)}</>}
              <div className="mt-5 border-t pt-5">
                {user ? <><p className="wrap-anywhere px-3 text-sm text-muted-foreground">Signed in as <strong className="text-foreground">{user.username}</strong> ({user.role})</p><Button variant="ghost" className="mt-2 w-full justify-start" disabled={signingOut} onClick={handleLogout}><LogOut />{signingOut ? "Signing out…" : "Log out"}</Button></> : !loading && <><SheetClose asChild><Link href="/login" className="nav-link"><LogIn size={18} />Log in</Link></SheetClose><SheetClose asChild><Link href="/register" className="nav-link"><UserRound size={18} />Register</Link></SheetClose></>}
              </div>
            </nav>
            <div className="mt-auto flex items-center justify-between border-t py-4 text-sm text-muted-foreground"><span>Appearance</span><ThemeToggle /></div>
          </SheetContent>
        </Sheet>
        <Link href="/" className="flex min-h-11 min-w-0 shrink-0 items-center font-serif text-[clamp(1.25rem,3.4vw,1.75rem)] font-semibold leading-none tracking-tight">E-commerce<span aria-hidden="true" className="text-clay">.</span></Link>
        <nav className="ml-6 hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          <Link href="/" className="nav-link" aria-current={current("/")}>Products</Link>
          {user && <Link href="/orders/me" className="nav-link" aria-current={current("/orders/me")}>My orders</Link>}
          {user?.role === "admin" && <DropdownMenu>
            <DropdownMenuTrigger asChild><Button variant="ghost">Admin <ChevronDown className="size-3" /></Button></DropdownMenuTrigger>
            <DropdownMenuContent>{adminLinks.map(({ href, label, icon: Icon }) => <DropdownMenuItem key={href} asChild><Link href={href} aria-current={current(href)}><Icon className="size-4"/>{label}</Link></DropdownMenuItem>)}</DropdownMenuContent>
          </DropdownMenu>}
        </nav>
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <div className="hidden sm:block"><ThemeToggle /></div>
          {!loading && <DropdownMenu>
            <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" aria-label={user ? "Account menu" : "Account options"} className="hidden sm:inline-flex"><UserRound className="size-5" /></Button></DropdownMenuTrigger>
            <DropdownMenuContent>
              {user ? <>
                <div className="max-w-64 px-3 py-3"><p className="wrap-anywhere font-semibold">{user.username}</p><p className="wrap-anywhere text-xs text-muted-foreground">{user.email} · {user.role}</p></div>
                <DropdownMenuSeparator className="my-1 border-t" />
                <DropdownMenuItem asChild><Link href="/orders/me"><Package className="size-4"/>My orders</Link></DropdownMenuItem>
                <DropdownMenuItem onSelect={handleLogout} disabled={signingOut}><LogOut className="size-4"/>{signingOut ? "Signing out…" : "Log out"}</DropdownMenuItem>
              </> : <><DropdownMenuItem asChild><Link href="/login"><LogIn className="size-4"/>Log in</Link></DropdownMenuItem><DropdownMenuItem asChild><Link href="/register"><UserRound className="size-4"/>Register</Link></DropdownMenuItem></>}
            </DropdownMenuContent>
          </DropdownMenu>}
          <Button asChild variant="outline" className="relative gap-2 px-2.5 sm:px-3"><Link href="/cart" aria-label={`Cart${hydrated ? `, ${count} item${count === 1 ? "" : "s"}` : ""}`} aria-current={current("/cart")}><ShoppingBag className="size-5" /><span className="hidden md:inline">Cart</span><span className="inline-flex min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs tabular-nums text-primary-foreground">{hydrated ? count : "—"}</span></Link></Button>
        </div>
      </div>
    </header>
    <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">{children}</main>
    <footer className="border-t bg-card">
      <div className="site-container flex flex-col justify-between gap-3 py-6 sm:flex-row sm:items-center">
        <Link className="flex min-h-11 items-center font-serif text-xl font-semibold" href="/">E-commerce<span aria-hidden="true" className="text-clay">.</span></Link>
        <nav className="flex flex-wrap gap-x-5 gap-y-1" aria-label="Footer navigation"><Link className="text-link" href="/">Products <ArrowUpRight size={14}/></Link><Link className="text-link" href="/cart">Cart <ArrowUpRight size={14}/></Link>{user && <Link className="text-link" href="/orders/me">My orders <ArrowUpRight size={14}/></Link>}</nav>
      </div>
    </footer>
  </div>;
}
