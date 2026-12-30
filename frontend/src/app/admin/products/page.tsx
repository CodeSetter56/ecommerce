"use client";
import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpDown, Download, Eye, Plus, Search } from "lucide-react";
import { productApi } from "@/api/client";
import type { ProductOut } from "@/api/types";
import { useAuth } from "@/auth/AuthProvider";
import { formatCents } from "@/lib/format";
import { productsToCsv } from "@/lib/csv";
import { Button } from "@/components/ui/button";
import { AccessDenied, ErrorMessage, PageFrame, PageHeading, PageSkeleton, StockBadge } from "@/components/page-ui";
import { Pagination, paginate } from "@/components/pagination";
import { ProductImage } from "@/components/product-image";

const TABS = {
  "All products": () => true,
  "In stock": (p: ProductOut) => p.stock_qty > 0,
  "Out of stock": (p: ProductOut) => p.stock_qty <= 0,
};
type SortKey = "name" | "price_cents" | "stock_qty";

export default function AdminProductsPage() {
  const { user, loading: authLoading } = useAuth();
  const isAdmin = user?.role === "admin";
  const query = useQuery({ queryKey: ["products"], queryFn: productApi.list, enabled: isAdmin });
  const [tab, setTab] = useState<keyof typeof TABS>("All products");
  const [search, setSearch] = useState("");
  const [size, setSize] = useState(10);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 } | null>(null);
  const [selected, setSelected] = useState<ReadonlySet<number>>(new Set());

  if (authLoading) return <PageSkeleton title="Products" />;
  if (!user || !isAdmin) return <AccessDenied title="Products" />;
  if (query.isLoading) return <PageSkeleton title="Products" />;
  if (query.error || !query.data) return <PageFrame><PageHeading title="Products" /><ErrorMessage message="Could not load products." retry={() => void query.refetch()} /></PageFrame>;

  const all = query.data;
  const needle = search.trim().toLowerCase();
  const rows = all.filter((p) => TABS[tab](p) && p.name.toLowerCase().includes(needle));
  if (sort) rows.sort((a, b) => sort.dir * (sort.key === "name" ? a.name.localeCompare(b.name) : a[sort.key] - b[sort.key]));
  const { visible, count, current, start } = paginate(rows, page, size);
  const chosen = rows.filter((p) => selected.has(p.id));
  const allOnPage = visible.length > 0 && visible.every((p) => selected.has(p.id));

  function toggle(ids: number[], on: boolean) {
    setSelected((prev) => {
      const next = new Set(prev);
      for (const id of ids) if (on) next.add(id); else next.delete(id);
      return next;
    });
  }
  function exportCsv() {
    const url = URL.createObjectURL(new Blob([productsToCsv(chosen.length ? chosen : rows)], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url; link.download = "products.csv"; link.click();
    URL.revokeObjectURL(url);
  }
  const sortable = (key: SortKey, label: string) => <th scope="col" aria-sort={sort?.key === key ? (sort.dir === 1 ? "ascending" : "descending") : "none"}>
    <button type="button" className="inline-flex min-h-6 items-center gap-1.5" onClick={() => setSort({ key, dir: sort?.key === key && sort.dir === 1 ? -1 : 1 })}>{label}<ArrowUpDown className="size-3.5" aria-hidden="true" /></button>
  </th>;

  return <PageFrame>
    <PageHeading title="Products">
      <div className="flex flex-wrap gap-3">
        <Button variant="outline" className="border-primary text-primary" disabled={rows.length === 0} onClick={exportCsv}><Download />{chosen.length ? `Export ${chosen.length} selected` : "Export"}</Button>
        <Button asChild><Link href="/admin/products/new"><Plus />Add product</Link></Button>
      </div>
    </PageHeading>
    <section className="panel p-4 sm:p-6">
      <div className="flex w-fit max-w-full flex-wrap overflow-hidden rounded-lg border" role="group" aria-label="Filter by stock">
        {(Object.keys(TABS) as (keyof typeof TABS)[]).map((name) => <button key={name} type="button" aria-pressed={tab === name} onClick={() => { setTab(name); setPage(1); }} className="min-h-11 border-r px-4 text-sm font-medium last:border-r-0 aria-pressed:bg-primary aria-pressed:text-primary-foreground">{name}</button>)}
      </div>
      <div className="my-5 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
        <h2 className="font-semibold">{rows.length} {rows.length === 1 ? "product" : "products"}</h2>
        <label className="flex items-center gap-2">Show<select value={size} onChange={(e) => { setSize(Number(e.target.value)); setPage(1); }} className="min-h-11 rounded-md border border-input bg-card px-3">{[10, 25, 50].map((n) => <option key={n}>{n}</option>)}</select></label>
        <span className="text-muted-foreground">Showing {rows.length ? start + 1 : 0}–{start + visible.length} of {rows.length}</span>
        <label className="relative w-full sm:ml-auto sm:w-64"><span className="sr-only">Search products by name</span><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" /><input type="search" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search products" className="min-h-11 w-full rounded-md border border-input bg-card pl-9 pr-3" /></label>
      </div>
      <div className="relative overflow-x-auto rounded-lg border">
        <table className="data-table min-w-[760px]">
          <thead><tr>
            <th scope="col" className="w-10"><input type="checkbox" className="size-4 accent-primary" aria-label="Select all on this page" checked={allOnPage} onChange={(e) => toggle(visible.map((p) => p.id), e.target.checked)} /></th>
            {sortable("name", "Product name")}<th scope="col">Image</th>{sortable("price_cents", "Sale price")}<th scope="col">Status</th>{sortable("stock_qty", "Inventory")}<th scope="col">ID</th><th scope="col">Actions</th>
          </tr></thead>
          <tbody>
            {visible.map((p) => <tr key={p.id}>
              <td><input type="checkbox" className="size-4 accent-primary" aria-label={`Select ${p.name}`} checked={selected.has(p.id)} onChange={(e) => toggle([p.id], e.target.checked)} /></td>
              <td className="max-w-72 wrap-anywhere font-medium">{p.name}</td>
              <td><ProductImage product={p} className="size-10 rounded-md border bg-tile" /></td>
              <td className="tabular-nums">{formatCents(p.price_cents)}</td>
              <td><StockBadge stock={p.stock_qty} /></td>
              <td className="tabular-nums">{p.stock_qty}</td>
              <td className="tabular-nums text-muted-foreground">{p.id}</td>
              <td><Button asChild variant="ghost" size="icon"><Link href={`/products/${p.id}`} aria-label={`View ${p.name} in store`}><Eye /></Link></Button></td>
            </tr>)}
            {visible.length === 0 && <tr><td colSpan={8} className="py-10! text-center text-muted-foreground">{all.length ? "No products match." : "No products yet. Add your first one."}</td></tr>}
          </tbody>
        </table>
      </div>
      <Pagination page={current} count={count} onChange={setPage} />
    </section>
  </PageFrame>;
}
