import Link from "next/link";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Always-visible pager: first / prev / current-total indicator / next / last. */
export function Pagination({ page, count, onChange }: { page: number; count: number; onChange: (page: number) => void }) {
  return <nav aria-label="Pagination" className="mt-8 flex flex-wrap items-center justify-center gap-1.5">
    <Button variant="ghost" size="icon" aria-label="First page" disabled={page === 1} onClick={() => onChange(1)}><ChevronsLeft /></Button>
    <Button variant="ghost" size="icon" aria-label="Previous page" disabled={page === 1} onClick={() => onChange(page - 1)}><ChevronLeft /></Button>
    <span aria-current="page" className="px-2 text-sm tabular-nums">{page}/{count}</span>
    <Button variant="ghost" size="icon" aria-label="Next page" disabled={page === count} onClick={() => onChange(page + 1)}><ChevronRight /></Button>
    <Button variant="ghost" size="icon" aria-label="Last page" disabled={page === count} onClick={() => onChange(count)}><ChevronsRight /></Button>
  </nav>;
}

/** Server-safe pager: renders plain Links, so it works in RSC pages. */
export function ServerPagination({ page, count, makeHref }: { page: number; count: number; makeHref: (page: number) => string }) {
  const icon = buttonVariants({ variant: "ghost", size: "icon" });
  return <nav aria-label="Pagination" className="mt-8 flex flex-wrap items-center justify-center gap-1.5">
    <Link href={makeHref(1)} aria-label="First page" className={cn(icon, page === 1 && "pointer-events-none opacity-55")}><ChevronsLeft /></Link>
    <Link href={makeHref(page - 1)} aria-label="Previous page" className={cn(icon, page === 1 && "pointer-events-none opacity-55")}><ChevronLeft /></Link>
    <span aria-current="page" className="px-2 text-sm tabular-nums">{page}/{count}</span>
    <Link href={makeHref(page + 1)} aria-label="Next page" className={cn(icon, page === count && "pointer-events-none opacity-55")}><ChevronRight /></Link>
    <Link href={makeHref(count)} aria-label="Last page" className={cn(icon, page === count && "pointer-events-none opacity-55")}><ChevronsRight /></Link>
  </nav>;
}
