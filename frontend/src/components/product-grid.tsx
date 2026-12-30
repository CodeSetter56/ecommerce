import type { ProductOut } from "@/api/types";
import { ProductCard } from "./product-card";

/** Responsive grid of product cards; shows an empty state when there are none. */
export function ProductGrid({ products }: { products: ProductOut[] }) {
  if (products.length === 0) {
    return <p className="text-muted-foreground">No products yet.</p>;
  }
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
