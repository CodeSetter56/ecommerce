"use client";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/cart/CartProvider";
import { Button } from "@/components/ui/button";
import { ShoppingBag, Check } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

interface AddToCartButtonProps { productId: number; stock: number; disabled?: boolean; }
export function AddToCartButton({ productId, stock, disabled = false }: AddToCartButtonProps) {
  const { add, lines, hydrated } = useCart();
  const [added, setAdded] = useState(false);
  const pendingQty = useRef<number | null>(null);
  const cartQty = lines.find((line) => line.product_id === productId)?.qty ?? 0;
  const outOfStock = stock <= 0;
  const maxReached = cartQty >= stock;
  useEffect(() => {
    if (pendingQty.current !== null && cartQty > pendingQty.current) {
      pendingQty.current = null;
      toast.success("Added to cart");
    }
  }, [cartQty]);
  useEffect(() => {
    if (!added) return;
    const timeoutId = window.setTimeout(() => setAdded(false), 1500);
    return () => window.clearTimeout(timeoutId);
  }, [added]);
  function handleAdd() {
    if (disabled || !hydrated || outOfStock || maxReached || !Number.isInteger(productId) || productId <= 0 || !Number.isInteger(stock)) return;
    pendingQty.current = cartQty;
    add(productId, stock);
    setAdded(true);
  }
  return <div className="grid gap-3">
    <Button className="w-full" size="lg" onClick={handleAdd} disabled={disabled || !hydrated || outOfStock || maxReached}>
      {added && !maxReached ? <Check/> : <ShoppingBag/>}
      {outOfStock ? "Out of stock" : maxReached ? "Maximum quantity reached" : added ? "Added ✓" : "Add to cart"}
    </Button>
    <p className="text-sm text-muted-foreground" aria-live="polite">{cartQty > 0 ? `${cartQty} in your cart` : !hydrated ? "Loading your cart…" : ""}</p>
    {cartQty > 0 && <Button asChild variant="outline"><Link href="/cart">View cart</Link></Button>}
  </div>;
}
