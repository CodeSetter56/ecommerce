import type { ProductOut } from "@/api/types";

/** The API has no image field yet. When it does, return the product's own URL(s) here. */
export function productImages(product?: ProductOut): { src: string; label: string }[] {
  void product;
  return [
    { src: "/placeholder.svg", label: "Angle view" },
    { src: "/placeholder-front.svg", label: "Front view" },
    { src: "/placeholder-top.svg", label: "Top view" },
    { src: "/placeholder-detail.svg", label: "Detail view" },
  ];
}
