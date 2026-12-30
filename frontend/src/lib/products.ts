import type { ProductOut } from "@/api/types";

const API_BASE = process.env.BACKEND_BASE_URL!;

async function fetchJson<T>(path: string): Promise<T | null> {
  const res = await fetch(`${API_BASE}${path}`, {
    cache: "no-store",
  });

  if (!res.ok) {
    console.error("Backend fetch failed:", res.status, await res.text());
    return null;
  }

  return (await res.json()) as T;
}

export async function getProducts(): Promise<ProductOut[]> {
  const products = await fetchJson<ProductOut[]>("/products");
  return products ?? [];
}

export async function getProduct(id: string): Promise<ProductOut | null> {
  return fetchJson<ProductOut>(`/products/${id}`);
}