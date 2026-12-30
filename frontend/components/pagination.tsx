import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

/** 1 … 4 5 6 … 20 */
function pageList(page: number, count: number): (number | "gap")[] {
  const keep = [...new Set([1, page - 1, page, page + 1, count])].filter((n) => n >= 1 && n <= count).sort((a, b) => a - b);
  return keep.flatMap((n, i) => (i > 0 && n - keep[i - 1] > 1 ? ["gap" as const, n] : [n]));
}

export function paginate<T>(items: T[], page: number, size: number) {
  const count = Math.max(1, Math.ceil(items.length / size));
  const current = Math.min(Math.max(1, page), count);
  return { count, current, start: (current - 1) * size, visible: items.slice((current - 1) * size, current * size) };
}

export function Pagination({ page, count, onChange }: { page: number; count: number; onChange: (page: number) => void }) {
  if (count < 2) return null;
  return <nav aria-label="Pagination" className="mt-8 flex flex-wrap items-center justify-center gap-1.5">
    <Button variant="ghost" size="icon" aria-label="Previous page" disabled={page === 1} onClick={() => onChange(page - 1)}><ChevronLeft /></Button>
    {pageList(page, count).map((n, i) => n === "gap" ? <span key={`gap-${i}`} className="px-2 text-muted-foreground">…</span> :
      <Button key={n} size="icon" variant={n === page ? "default" : "outline"} className={n === page ? "" : "border-border"} aria-current={n === page ? "page" : undefined} aria-label={`Page ${n}`} onClick={() => onChange(n)}>{n}</Button>)}
    <Button variant="ghost" size="icon" aria-label="Next page" disabled={page === count} onClick={() => onChange(page + 1)}><ChevronRight /></Button>
  </nav>;
}
