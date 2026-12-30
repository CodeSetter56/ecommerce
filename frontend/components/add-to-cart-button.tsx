"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCart } from "@/cart/CartProvider";
import { Button } from "@/components/ui/button";
import { ShoppingCart, Check, Minus, Plus, Zap } from "lucide-react";
import { toast } from "sonner";

interface AddToCartButtonProps { productId: number; stock: number; disabled?: boolean; }
export function AddToCartButton({ productId, stock, disabled = false }: AddToCartButtonProps) {
  const { add, lines, hydrated } = useCart();
  const router = useRouter();
  const [added, setAdded] = useState(false);
  const [wanted, setWanted] = useState(1);
  const pendingQty = useRef<number | null>(null);
  const cartQty = lines.find((line) => line.product_id === productId)?.qty ?? 0;
  const outOfStock = stock <= 0;
  const maxReached = cartQty >= stock;
  const room = Math.max(0, stock - cartQty);
  const qty = Math.min(wanted, Math.max(1, room));
  const blocked = disabled || !hydrated || outOfStock || !Number.isInteger(productId) || productId <= 0 || !Number.isInteger(stock);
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
    if (blocked || maxReached) return;
    pendingQty.current = cartQty;
    add(productId, stock, qty);
    setWanted(1);
    setAdded(true);
  }
  function handleBuyNow() {
    if (blocked) return;
    // With everything already in the cart, go straight to checkout.
    if (!maxReached) add(productId, stock, qty);
    router.push("/checkout");
  }
  return <div className="grid gap-4">
    <div className="flex items-center gap-6">
      <span className="font-semibold">Quantity</span>
      <div className="flex items-center rounded-lg border">
        <Button variant="ghost" size="icon" aria-label="Decrease quantity" disabled={blocked || maxReached || qty <= 1} onClick={() => setWanted(qty - 1)}><Minus /></Button>
        <span className="min-w-8 text-center font-medium tabular-nums" aria-live="polite">{qty}</span>
        <Button variant="ghost" size="icon" aria-label="Increase quantity" disabled={blocked || qty >= room} onClick={() => setWanted(qty + 1)}><Plus /></Button>
      </div>
    </div>
    <div className="grid gap-3 sm:grid-cols-[1.1fr_1fr]">
      <Button size="lg" className="rounded-lg" onClick={handleAdd} disabled={blocked || maxReached}>
        {added && !maxReached ? <Check /> : <ShoppingCart />}
        {outOfStock ? "Out of stock" : maxReached ? "Maximum quantity reached" : added ? "Added ✓" : "Add to cart"}
      </Button>
      <Button size="lg" variant="outline" className="rounded-lg border-primary text-primary" onClick={handleBuyNow} disabled={blocked}><Zap />Buy now</Button>
    </div>
    <p className="text-sm text-muted-foreground" aria-live="polite">
      {cartQty > 0 ? <>{cartQty} in your cart. <Link href="/cart" className="font-medium text-primary underline">View cart</Link></> : !hydrated ? "Loading your cart…" : ""}
    </p>
  </div>;
}
