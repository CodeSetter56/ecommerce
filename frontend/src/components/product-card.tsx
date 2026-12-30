import Link from "next/link";
import type { ProductOut } from "@/api/types";
import { formatCents } from "@/lib/format";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";

/** Presentational product card; the whole card links to the detail page. */
export function ProductCard({ product }: { product: ProductOut }) {
  return (
    <Link href={`/products/${product.id}`} className="group">
      <Card>
        <CardHeader>
          <CardTitle className="line-clamp-1 group-hover:underline">{product.name}</CardTitle>
          <CardDescription className="line-clamp-2">{product.description}</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-between">
          <span className="font-semibold">{formatCents(product.price_cents)}</span>
          <span className="text-sm text-muted-foreground">
            {product.stock_qty > 0 ? `${product.stock_qty} in stock` : "Out of stock"}
          </span>
        </CardContent>
      </Card>
    </Link>
  );
}
