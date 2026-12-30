
"use client";

import { useEffect, useState } from "react";
import { useCart } from "@/cart/CartProvider";
import { Button } from "@/components/ui/button";

interface AddToCartButtonProps {
  productId: number;
  stock: number;
  disabled?: boolean;
}

export function AddToCartButton({
  productId,
  stock,
  disabled = false,
}: AddToCartButtonProps) {
  const { add, lines, hydrated } = useCart();

  const [added, setAdded] = useState(false);

  const cartQty =
    lines.find((line) => line.product_id === productId)?.qty ?? 0;

  const outOfStock = stock <= 0;
  const maxReached = cartQty >= stock;

  useEffect(() => {
    if (!added) return;

    const timeoutId = window.setTimeout(() => {
      setAdded(false);
    }, 1500);

    return () => window.clearTimeout(timeoutId);
  }, [added]);

  function handleAdd() {
    if (disabled || !hydrated || outOfStock || maxReached) return;

    add(productId, stock);
    setAdded(true);
  }

  return (
    <Button
      onClick={handleAdd}
      disabled={disabled || !hydrated || outOfStock || maxReached}
    >
      {outOfStock
        ? "Out of stock"
        : maxReached
          ? "Maximum quantity reached"
          : added
            ? "Added ✓"
            : "Add to cart"}
    </Button>
  );
}
