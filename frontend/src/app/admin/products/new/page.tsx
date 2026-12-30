"use client";
import { useState, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, LoaderCircle } from "lucide-react";
import { productApi } from "@/api/client";
import { useAuth } from "@/auth/AuthProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AccessDenied, BackLink, PageFrame, PageHeading, PageSkeleton } from "@/components/page-ui";
import { AdminNav } from "@/components/admin-nav";

export default function NewProductPage() {
  const { user, loading: authLoading } = useAuth();
  const isAdmin = user?.role === "admin";
  const router = useRouter();
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [priceCents, setPriceCents] = useState("");
  const [stockQty, setStockQty] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  if (authLoading) return <PageSkeleton title="New product"/>;
  if (!user || !isAdmin) return <AccessDenied title="New product"/>;
  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault(); setError(null); setSubmitting(true);
    try {
      await productApi.create({ name, description: description || undefined, price_cents: Number(priceCents), stock_qty: stockQty === "" ? undefined : Number(stockQty) });
      void queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success("Product created"); router.push("/admin");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Something went wrong. Try again.";
      setError(message); toast.error(message);
    } finally { setSubmitting(false); }
  }
  return <PageFrame><AdminNav/><BackLink href="/admin">Back to dashboard</BackLink><PageHeading title="New product" description="Create a product in the catalog."/>
    <section className="panel max-w-3xl p-5 sm:p-8">
      <form onSubmit={handleSubmit} className="grid gap-6" noValidate>
        <div className="grid gap-2"><Label htmlFor="name">Name</Label><Input id="name" name="name" value={name} onChange={(e) => setName(e.target.value)} required/></div>
        <div className="grid gap-2"><Label htmlFor="description">Description (optional)</Label><textarea id="description" name="description" rows={5} value={description} onChange={(e) => setDescription(e.target.value)} className="min-h-28 w-full resize-y rounded-md border border-input bg-card px-3.5 py-3 text-base leading-relaxed focus-visible:border-ring"/></div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="grid gap-2"><Label htmlFor="price_cents">Price (cents)</Label><Input id="price_cents" name="price_cents" type="number" min={1} step={1} value={priceCents} onChange={(e) => setPriceCents(e.target.value)} required/><p className="text-xs text-muted-foreground">Enter the price in integer USD cents.</p></div>
          <div className="grid content-start gap-2"><Label htmlFor="stock_qty">Stock (optional)</Label><Input id="stock_qty" name="stock_qty" type="number" min={0} step={1} value={stockQty} onChange={(e) => setStockQty(e.target.value)}/></div>
        </div>
        {error && <p role="alert" className="field-error">{error}</p>}
        <div className="border-t pt-5"><Button type="submit" size="lg" className="w-full sm:w-auto" disabled={submitting}>{submitting ? <><LoaderCircle className="animate-spin"/>Creating…</> : <><Plus/>Create product</>}</Button></div>
      </form>
    </section>
  </PageFrame>;
}
