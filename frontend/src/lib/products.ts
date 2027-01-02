import type { Paged, ProductOut } from "@/api/types";

export interface ProductQuery { page?: number; limit?: number; q?: string; stock?: "in" | "low" | "out"; order?: "asc" | "desc"; }

export class CatalogError extends Error {
  constructor(public readonly status?: number) {
    super("Could not load products from the backend.");
    this.name = "CatalogError";
  }
}
async function fetchJson<T>(path: string, allowNotFound = false): Promise<T | null> {
  const base = process.env.BACKEND_BASE_URL;
  if (!base) throw new CatalogError();
  let res: Response;
  try {
    res = await fetch(`${base.replace(/\/$/, "")}${path}`, { cache: "no-store" });
  } catch {
    throw new CatalogError();
  }
  if (allowNotFound && res.status === 404) return null;
  if (!res.ok) throw new CatalogError(res.status);
  try {
    return (await res.json()) as T;
  } catch {
    throw new CatalogError(res.status);
  }
}
export async function getProducts(params: ProductQuery = {}): Promise<Paged<ProductOut>> {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value !== undefined) qs.set(key, String(value));
  const s = qs.toString();
  const data = await fetchJson<Paged<ProductOut>>(`/products${s ? `?${s}` : ""}`);
  if (!data || !Array.isArray(data.items)) throw new CatalogError();
  return { items: data.items, total: typeof data.total === "number" ? data.total : data.items.length };
}
export async function getProduct(id: string): Promise<ProductOut | null> {
  return fetchJson<ProductOut>(`/products/${id}`, true);
}
