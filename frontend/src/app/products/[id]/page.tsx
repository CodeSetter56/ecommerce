import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { formatCents } from "@/lib/format";
import { getProduct } from "@/lib/products";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) return {};
  // Root layout title is appended automatically ("Name | E-commerce").
  return {
    title: product.name,
    description: product.description,
    openGraph: {
      title: `${product.name} — E-commerce`,
      description: product.description,
      type: "website",
    },
  };
}

export default function ProductPage({ params }: Props) {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <Suspense fallback={<p className="text-muted-foreground">Loading…</p>}>
        <ProductDetails params={params} />
      </Suspense>
    </div>
  );
}

async function ProductDetails({ params }: Props) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) notFound();

  return (
  <>
    <Link href="/" className="text-sm text-muted-foreground hover:underline">
      ← All products
    </Link>

    <h1 className="mt-4 text-2xl font-semibold tracking-tight">
      {product.name}
    </h1>

    <p className="mt-3 whitespace-pre-line text-muted-foreground">
      {product.description}
    </p>

    <div className="mt-6 flex items-center gap-4">
      <span className="text-lg font-semibold">
        {formatCents(product.price_cents)}
      </span>

      <span className="text-sm text-muted-foreground">
        {product.stock_qty > 0
          ? `${product.stock_qty} in stock`
          : "Out of stock"}
      </span>
    </div>

    <div className="mt-6">
      <AddToCartButton
        productId={product.id}
        stock={product.stock_qty}
      />
    </div>
  </>
);
}
