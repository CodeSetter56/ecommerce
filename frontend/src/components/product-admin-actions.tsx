"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Pencil, Trash2 } from "lucide-react";
import { NETWORK_ERROR, productApi } from "@/api/client";
import { useAuth } from "@/auth/AuthProvider";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

/** Admin-only edit/delete actions shown under the buy box; renders nothing for guests and buyers. */
export function ProductAdminActions({ productId }: { productId: number }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  if (loading || user?.role !== "admin") return null;

  async function handleDelete() {
    if (busy) return;
    setBusy(true);
    try {
      const { message } = await productApi.remove(productId);
      void queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success(message);
      router.push("/admin/products");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : NETWORK_ERROR);
    } finally {
      setBusy(false);
    }
  }

  return <div className="mt-4 flex gap-2 border-t pt-4">
    <Button asChild variant="outline" size="sm"><Link href={`/admin/products/${productId}`}><Pencil />Edit</Link></Button>
    <AlertDialog open={open} onOpenChange={(o) => { if (!busy) setOpen(o); }}>
      <AlertDialogTrigger asChild><Button variant="destructive" size="sm"><Trash2 />Delete</Button></AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this product?</AlertDialogTitle>
          <AlertDialogDescription>This permanently removes the product from your store.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel>
          <Button variant="destructive" onClick={() => void handleDelete()} disabled={busy}>{busy ? "Deleting…" : "Delete"}</Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>;
}
