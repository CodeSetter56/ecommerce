import { ProductGrid } from "@/components/product-grid";
import { getProducts } from "@/lib/products";

export default async function Home() {
  const products = await getProducts();
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight">Products</h1>
      <ProductGrid products={products} />
    </div>
  );
}
