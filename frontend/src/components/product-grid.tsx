import type { ProductOut } from "@/api/types";
import { ProductCard } from "./product-card";
import { RevealGrid } from "./reveal-grid";
import { EmptyState } from "@/components/page-ui";
export function ProductGrid({ products }: { products: ProductOut[] }) {
  if (products.length === 0) return <EmptyState title="No products yet." description="The catalogue is currently empty." />;
  return <RevealGrid>{products.map((product, index) => <ProductCard key={product.id} product={product} index={index}/>)}</RevealGrid>;
}
