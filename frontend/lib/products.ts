import type { ProductOut } from "@/api/types";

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
export async function getProducts(): Promise<ProductOut[]> {
  const products = await fetchJson<ProductOut[]>("/products");
  if (!Array.isArray(products)) throw new CatalogError();
  return products;
}
export async function getProduct(id: string): Promise<ProductOut | null> {
  return fetchJson<ProductOut>(`/products/${id}`, true);
}
