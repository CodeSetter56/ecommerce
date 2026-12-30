import { Skeleton } from "@/components/ui/skeleton";
export default function Loading() {
  return <div className="site-container py-8" role="status" aria-busy="true"><span className="sr-only">Loading…</span><Skeleton className="h-72 w-full rounded-xl lg:h-96"/><Skeleton className="mt-12 h-10 w-48"/><div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{Array.from({length: 4}, (_, i) => <Skeleton key={i} className="h-56"/>)}</div></div>;
}
