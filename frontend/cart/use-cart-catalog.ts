"use client";
import { useQuery } from "@tanstack/react-query";
import { productApi } from "@/api/client";
import type { CartLine } from "./CartProvider";

export function useCartCatalog(lines: CartLine[]) {
  const query = useQuery({ queryKey: ["products"], queryFn: productApi.list });
  const byId = new Map((query.data ?? []).map((product) => [product.id, product]));
  const missing = lines.some((line) => !byId.has(line.product_id));
  const priced = query.isSuccess && !missing;
  const total = priced ? lines.reduce((sum, line) => sum + byId.get(line.product_id)!.price_cents * line.qty, 0) : null;
  return { ...query, byId, missing, priced, total };
}
