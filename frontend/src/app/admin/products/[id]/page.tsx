"use client";
import { Suspense, useEffect, useState, type SubmitEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Check, LoaderCircle } from "lucide-react";
import { NETWORK_ERROR, productApi } from "@/api/client";
import { useAuth } from "@/auth/AuthProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AccessDenied, BackLink, ErrorMessage, PageFrame, PageHeading, PageSkeleton } from "@/components/page-ui";

function EditProductContent() {
  const { user, loading: authLoading } = useAuth();
  const isAdmin = user?.role === "admin";
  const router = useRouter();
  const queryClient = useQueryClient();
  const params = useParams<{ id: string | string[] }>();
  const rawId = Array.isArray(params.id) ? params.id[0] : params.id;
  const productId = Number(rawId);
  const validId = Number.isInteger(productId) && productId > 0;
  const query = useQuery({ queryKey: ["product", productId], queryFn: () => productApi.get(productId), enabled: isAdmin && validId });
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [priceCents, setPriceCents] = useState("");
  const [stockQty, setStockQty] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  useEffect(() => {
    if (query.data) { setName(query.data.name); setDescription(query.data.description); setPriceCents(String(query.data.price_cents)); setStockQty(String(query.data.stock_qty)); }
  }, [query.data]);
  if (authLoading) return <PageSkeleton title="Edit product"/>;
  if (!user || !isAdmin) return <AccessDenied title="Edit product"/>;
  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault(); setError(null); setSubmitting(true);
    try {
      const { message } = await productApi.update(productId, { name, description, price_cents: Number(priceCents), stock_qty: stockQty === "" ? 0 : Number(stockQty) });
      void queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success(message); router.push("/admin/products");
    } catch (err) {
      const message = err instanceof Error ? err.message : NETWORK_ERROR;
      setError(message); toast.error(message);
    } finally { setSubmitting(false); }
  }
  if (!validId) return <PageFrame><BackLink href="/admin/products">Back to products</BackLink><PageHeading title="Product not found" description="Invalid product id."/></PageFrame>;
  if (query.isLoading) return <PageSkeleton title="Edit product"/>;
  if (query.error || !query.data) return <PageFrame><BackLink href="/admin/products">Back to products</BackLink><PageHeading title="Edit product"/><ErrorMessage message="Could not load product." retry={() => void query.refetch()}/></PageFrame>;
  const product = query.data;
  return <PageFrame><BackLink href="/admin/products">Back to products</BackLink>
    <PageHeading title={`Edit ${product.name}`} description="Update this product's details."/>
    <section className="panel max-w-3xl p-5 sm:p-8">
      <form onSubmit={handleSubmit} className="grid gap-6" noValidate>
        <div className="grid gap-2"><Label htmlFor="name">Name</Label><Input id="name" name="name" value={name} onChange={(e) => setName(e.target.value)} required/></div>
        <div className="grid gap-2"><Label htmlFor="description">Description (optional)</Label><textarea id="description" name="description" rows={5} value={description} onChange={(e) => setDescription(e.target.value)} className="min-h-28 w-full resize-y rounded-md border border-input bg-card px-3.5 py-3 text-base leading-relaxed focus-visible:border-ring"/></div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="grid gap-2"><Label htmlFor="price_cents">Price (cents)</Label><Input id="price_cents" name="price_cents" type="number" min={1} step={1} value={priceCents} onChange={(e) => setPriceCents(e.target.value)} required/><p className="text-xs text-muted-foreground">Enter the price in integer USD cents.</p></div>
          <div className="grid content-start gap-2"><Label htmlFor="stock_qty">Stock</Label><Input id="stock_qty" name="stock_qty" type="number" min={0} step={1} value={stockQty} onChange={(e) => setStockQty(e.target.value)}/></div>
        </div>
        {error && <p role="alert" className="field-error">{error}</p>}
        <div className="border-t pt-5"><Button type="submit" size="lg" className="w-full sm:w-auto" disabled={submitting}>{submitting ? <><LoaderCircle className="animate-spin"/>Saving…</> : <><Check/>Save changes</>}</Button></div>
      </form>
    </section>
  </PageFrame>;
}

export default function EditProductPage() {
  return <Suspense fallback={<PageSkeleton title="Edit product"/>}><EditProductContent/></Suspense>;
}
