import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ProductOut } from "@/api/types";
import { formatCents } from "@/lib/format";
import { StockBadge } from "@/components/page-ui";

export function ProductCard({ product, index = 0 }: { product: ProductOut; index?: number }) {
  return <Link href={`/products/${product.id}`} className="catalog-item group panel flex min-h-[220px] flex-col p-5 sm:p-6" style={{ "--reveal-delay": `${Math.min(index % 4, 3) * 45}ms` } as React.CSSProperties}>
    <div className="flex items-start justify-between gap-3"><StockBadge stock={product.stock_qty}/><ArrowUpRight className="size-5 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true"/></div>
    <h3 className="mt-5 wrap-anywhere font-serif text-[1.45rem] font-medium leading-tight tracking-tight">{product.name}</h3>
    {product.description && <p className="mt-2 line-clamp-3 wrap-anywhere text-sm leading-relaxed text-muted-foreground">{product.description}</p>}
    <div className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-6"><span className="font-semibold tabular-nums text-lg">{formatCents(product.price_cents)}</span><span className="text-xs font-medium text-primary">View product</span></div>
  </Link>;
}
