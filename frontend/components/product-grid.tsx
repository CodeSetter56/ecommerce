import type { ProductOut } from "@/api/types";
import { ProductCard } from "./product-card";
import { EmptyState } from "@/components/page-ui";
export function ProductGrid({ products }: { products: ProductOut[] }) {
  if (products.length === 0) return <EmptyState title="No products yet." description="The catalogue is currently empty." />;
  return <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div>;
}
