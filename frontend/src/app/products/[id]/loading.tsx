import { PageFrame } from "@/components/page-ui";
import { Skeleton } from "@/components/ui/skeleton";
export default function Loading() {
  return <PageFrame><div role="status" aria-busy="true"><span className="sr-only">Loading product…</span><Skeleton className="mb-6 h-10 w-36"/><div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]"><Skeleton className="h-72"/><Skeleton className="h-64"/></div></div></PageFrame>;
}
