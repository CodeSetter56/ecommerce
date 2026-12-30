"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { ApiError, orderApi } from "@/api/client";
import { useAuth } from "@/auth/AuthProvider";
import { useCart } from "@/cart/CartProvider";
import { useCartCatalog } from "@/cart/use-cart-catalog";
import { Button } from "@/components/ui/button";
import { formatCents } from "@/lib/format";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { BackLink, EmptyState, ErrorMessage, PageFrame, PageHeading, PageSkeleton } from "@/components/page-ui";

export default function CheckoutPage() {
  const { user, loading: authLoading } = useAuth();
  const { hydrated, lines, clear } = useCart();
  const router = useRouter();
  const catalog = useCartCatalog(lines);
  const mutation = useMutation({
    mutationFn: () => orderApi.checkout({ items: lines.map((l) => ({ product_id: l.product_id, qty: l.qty })) }),
    onSuccess: () => { clear(); toast.success("Order placed"); router.push("/orders/me"); },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : "Something went wrong. Try again."),
  });
  useEffect(() => { if (!authLoading && !user) router.replace("/login"); }, [authLoading, user, router]);
  if (authLoading || !hydrated) return <PageSkeleton title="Checkout"/>;
  if (!user) return <PageFrame><PageHeading title="Checkout"/><EmptyState locked title="Sign in to continue" description="You must be signed in to check out." href="/login" action="Log in"/></PageFrame>;
  if (lines.length === 0) return <PageFrame><PageHeading title="Checkout"/><EmptyState title="Your cart is empty — nothing to check out." href="/" action="Back to products"/></PageFrame>;
  if (catalog.isPending) return <PageSkeleton title="Checkout"/>;
  const error = mutation.error instanceof ApiError ? mutation.error.message : "Something went wrong. Try again.";
  return <PageFrame>
    <BackLink href="/cart">Back to cart</BackLink>
    <PageHeading title="Checkout" description="Review the items in your order before placing it."/>
    {catalog.isError && <div className="mb-5"><ErrorMessage message="Could not load product prices. Please retry before placing your order." retry={() => void catalog.refetch()}/></div>}
    {!catalog.isError && catalog.missing && <div className="mb-5"><ErrorMessage message="One or more products are unavailable. Return to your cart to remove them." /></div>}
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,370px)]">
      <section className="panel p-5 sm:p-8" aria-labelledby="review-title">
        <h2 id="review-title" className="font-serif text-2xl font-medium">Your items</h2>
        <ul className="mt-5 divide-y border-t">
          {lines.map((line) => {
            const product = catalog.byId.get(line.product_id);
            return <li key={line.product_id} className="flex flex-wrap items-baseline justify-between gap-3 py-4"><span className="min-w-20 flex-1 wrap-anywhere">{product?.name ?? "(unavailable)"} <span className="text-muted-foreground">× {line.qty}</span></span><span className="wrap-anywhere font-medium tabular-nums">{catalog.isSuccess && product ? formatCents(product.price_cents * line.qty) : "—"}</span></li>;
          })}
        </ul>
      </section>
      <aside className="panel grid gap-5 p-6 lg:sticky lg:top-24" aria-label="Order summary">
        <h2 className="font-serif text-2xl font-medium">Order summary</h2>
        <div className="min-w-0 border-y py-4"><p className="text-sm text-muted-foreground">Ordering as</p><p className="mt-1 wrap-anywhere font-medium">{user.username}</p><p className="wrap-anywhere text-sm text-muted-foreground">{user.email}</p></div>
        <div className="flex flex-wrap items-baseline justify-between gap-3"><span className="font-medium">Total</span><span className="wrap-anywhere text-2xl font-semibold tabular-nums">{catalog.total === null ? "Unavailable" : formatCents(catalog.total)}</span></div>
        <Button size="lg" onClick={() => mutation.mutate()} disabled={mutation.isPending || !catalog.priced}>{mutation.isPending ? <><LoaderCircle className="animate-spin"/>Placing order…</> : <>Place order <ArrowRight/></>}</Button>
        {mutation.error && <p className="field-error" role="alert">{error}</p>}
      </aside>
    </div>
  </PageFrame>;
}
