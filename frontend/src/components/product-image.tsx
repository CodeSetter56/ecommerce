import Image from "next/image";
import type { ProductOut } from "@/api/types";
import { productImages } from "@/lib/product-image";

export function ProductImage({ product, view = 0, className = "" }: { product?: ProductOut; view?: number; className?: string }) {
  const image = productImages(product)[view];
  // Decorative while it is a placeholder: the product name is always next to it.
  return <Image src={image.src} alt="" width={400} height={320} unoptimized className={`object-contain ${className}`} />;
}
