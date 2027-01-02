"use client";
import { useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Download, Pencil, Plus, Trash2 } from "lucide-react";
import { NETWORK_ERROR, productApi } from "@/api/client";
import type { ProductOut } from "@/api/types";
import { useAuth } from "@/auth/AuthProvider";
import { formatCents } from "@/lib/format";
import { productsToCsv } from "@/lib/csv";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { AccessDenied, ErrorMessage, PageFrame, PageHeading, PageSkeleton, StockBadge } from "@/components/page-ui";
import { Pagination } from "@/components/pagination";
import { ProductImage } from "@/components/product-image";

const PAGE_SIZE = 20;
const TABS = {
  "All products": undefined,
  "In stock": "in",
  "Out of stock": "out",
} as const;
type TabKey = keyof typeof TABS;

function DeleteProductAction({ product }: { product: ProductOut }) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  async function handleDelete() {
    if (busy) return;
    setBusy(true);
    try {
      const { message } = await productApi.remove(product.id);
      void queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success(message);
      setOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : NETWORK_ERROR);
    } finally {
      setBusy(false);
    }
  }
  return <AlertDialog open={open} onOpenChange={(o) => { if (!busy) setOpen(o); }}>
    <AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" aria-label={`Delete ${product.name}`}><Trash2 /></Button></AlertDialogTrigger>
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Delete {product.name}?</AlertDialogTitle>
        <AlertDialogDescription>This permanently removes the product from your store.</AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel>
        <Button variant="destructive" onClick={() => void handleDelete()} disabled={busy}>{busy ? "Deleting…" : "Delete"}</Button>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>;
}

export default function AdminProductsPage() {
  const { user, loading: authLoading } = useAuth();
  const isAdmin = user?.role === "admin";
  const [tab, setTab] = useState<TabKey>("All products");
  const [page, setPage] = useState(1);
  const stock = TABS[tab];
  const query = useQuery({
    queryKey: ["products", "admin", user?.id, tab, page],
    queryFn: () => productApi.list({ page, limit: PAGE_SIZE, ...(stock ? { stock } : {}) }),
    enabled: isAdmin,
  });

  if (authLoading) return <PageSkeleton title="Products" />;
  if (!user || !isAdmin) return <AccessDenied title="Products" />;
  if (query.isLoading) return <PageSkeleton title="Products" />;
  if (query.error || !query.data) return <PageFrame><PageHeading title="Products" /><ErrorMessage message="Could not load products." retry={() => void query.refetch()} /></PageFrame>;

  const { items, total } = query.data;
  const count = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const start = (page - 1) * PAGE_SIZE + 1;

  function exportCsv() {
    const url = URL.createObjectURL(new Blob([productsToCsv(items)], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url; link.download = "products.csv"; link.click();
    URL.revokeObjectURL(url);
  }

  return <PageFrame>
    <PageHeading title="Products">
      <div className="flex flex-wrap gap-3">
        <Button variant="outline" className="border-primary text-primary" disabled={items.length === 0} onClick={exportCsv}><Download />Export</Button>
        <Button asChild><Link href="/admin/products/new"><Plus />Add product</Link></Button>
      </div>
    </PageHeading>
    <section className="panel p-4 sm:p-6">
      <div className="flex w-fit max-w-full flex-wrap overflow-hidden rounded-lg border" role="group" aria-label="Filter by stock">
        {(Object.keys(TABS) as TabKey[]).map((name) => <button key={name} type="button" aria-pressed={tab === name} onClick={() => { setTab(name); setPage(1); }} className="min-h-11 border-r px-4 text-sm font-medium last:border-r-0 aria-pressed:bg-primary aria-pressed:text-primary-foreground">{name}</button>)}
      </div>
      <div className="my-5 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
        <h2 className="font-semibold">{total} {total === 1 ? "product" : "products"}</h2>
        <span className="text-muted-foreground">Showing {total ? start : 0}–{Math.min(start + items.length - 1, total)} of {total}</span>
      </div>
      <div className="relative overflow-x-auto rounded-lg border">
        <table className="data-table min-w-[760px]">
          <thead><tr>
            <th scope="col">Product name</th><th scope="col">Image</th><th scope="col">Sale price</th><th scope="col">Status</th><th scope="col">Inventory</th><th scope="col">ID</th><th scope="col">Actions</th>
          </tr></thead>
          <tbody>
            {items.map((p) => <tr key={p.id}>
              <td className="max-w-72 wrap-anywhere font-medium"><Link href={`/products/${p.id}`} className="hover:text-primary">{p.name}</Link></td>
              <td><ProductImage product={p} className="size-10 rounded-md border bg-tile" /></td>
              <td className="tabular-nums">{formatCents(p.price_cents)}</td>
              <td><StockBadge stock={p.stock_qty} /></td>
              <td className="tabular-nums">{p.stock_qty}</td>
              <td className="tabular-nums text-muted-foreground">{p.id}</td>
              <td><div className="flex gap-1"><Button asChild variant="ghost" size="icon"><Link href={`/admin/products/${p.id}`} aria-label={`Edit ${p.name}`}><Pencil /></Link></Button><DeleteProductAction product={p} /></div></td>
            </tr>)}
            {items.length === 0 && <tr><td colSpan={7} className="py-10! text-center text-muted-foreground">{total === 0 && tab === "All products" ? "No products yet. Add your first one." : "No products match this filter."}</td></tr>}
          </tbody>
        </table>
      </div>
      <Pagination page={page} count={count} onChange={setPage} />
    </section>
  </PageFrame>;
}
