import Link from "next/link";
import { ArrowLeft, ArrowRight, AlertCircle, LockKeyhole, PackageOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import type { OrderStatus } from "@/api/types";

export function PageFrame({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`site-container page-section ${className}`}>{children}</div>;
}
export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link href={href} className="text-link mb-3"><ArrowLeft size={16}/>{children}</Link>;
}
export function PageHeading({ title, description, children }: { title: string; description?: string; children?: React.ReactNode }) {
  return <div className="mb-7 flex flex-col justify-between gap-4 sm:mb-9 sm:flex-row sm:items-end"><div className="min-w-0"><h1 className="page-title">{title}</h1>{description && <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">{description}</p>}</div>{children}</div>;
}
export function EmptyState({ title, description, href, action, locked = false }: { title: string; description?: string; href?: string; action?: string; locked?: boolean }) {
  const Icon = locked ? LockKeyhole : PackageOpen;
  return <section className="panel flex min-h-64 flex-col items-center justify-center px-5 py-12 text-center"><div className="mb-5 flex size-14 items-center justify-center rounded-full bg-secondary text-primary"><Icon size={25} strokeWidth={1.5}/></div><h2 className="section-title">{title}</h2>{description && <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">{description}</p>}{href && action && <Button asChild className="mt-6"><Link href={href}>{action}<ArrowRight/></Link></Button>}</section>;
}
export function ErrorMessage({ message, retry }: { message: string; retry?: () => void }) {
  return <div className="panel flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between" role="alert"><div className="flex min-w-0 items-start gap-3 text-destructive"><AlertCircle className="mt-0.5 size-5 shrink-0"/><p className="wrap-anywhere text-sm font-medium leading-relaxed">{message}</p></div>{retry && <Button variant="outline" onClick={retry} className="sm:shrink-0">Try again</Button>}</div>;
}
export function PageSkeleton({ title = "Loading", rows = 3 }: { title?: string; rows?: number }) {
  return <PageFrame><div role="status" aria-label={`${title} loading`} aria-busy="true"><span className="sr-only">Loading…</span><Skeleton className="mb-8 h-12 w-44 max-w-full"/><div className="grid gap-4">{Array.from({ length: rows }, (_, i) => <Skeleton key={i} className="h-24 w-full"/>)}</div></div></PageFrame>;
}
const statusStyles: Record<OrderStatus, string> = {
  pending: "bg-warning-surface text-warning",
  paid: "bg-success-surface text-success",
  shipped: "bg-info-surface text-info",
  delivered: "bg-success-surface text-success",
  cancelled: "bg-danger-surface text-destructive",
};
export function OrderBadge({ status }: { status: OrderStatus }) {
  return <Badge className={statusStyles[status]}><span className="size-1.5 rounded-full bg-current" aria-hidden="true"/>{status[0].toUpperCase() + status.slice(1)}</Badge>;
}
export function StockBadge({ stock }: { stock: number }) {
  return <Badge className={stock > 0 ? "bg-success-surface text-success" : "bg-danger-surface text-destructive"}><span className="size-1.5 rounded-full bg-current" aria-hidden="true"/>{stock > 0 ? `${stock} in stock` : "Out of stock"}</Badge>;
}
export function AccessDenied({ title }: { title: string }) {
  return <PageFrame><PageHeading title={title}/><EmptyState locked title="Access restricted" description="This page is only available to admins." href="/" action="Back to products"/></PageFrame>;
}
