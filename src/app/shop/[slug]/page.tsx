import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductBySlug, getSimilarProducts } from "@/lib/square/catalog";
import { getOriginForProduct } from "@/lib/origins";
import { ProductDetailClient } from "@/components/products/ProductDetailClient";

export const dynamic = "force-dynamic";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    return { title: "Product Not Found | Coffee Latitudes" };
  }

  return {
    title: `${product.name} | Coffee Latitudes`,
    description: product.description.slice(0, 160),
    openGraph: {
      title: `${product.name} — Coffee Latitudes`,
      description: product.description.slice(0, 160),
      images: [product.imageUrl],
    },
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    notFound();
  }

  const [similarProducts, origin] = await Promise.all([
    getSimilarProducts(product, 3),
    getOriginForProduct(product.id),
  ]);

  return (
    <ProductDetailClient
      product={product}
      similarProducts={similarProducts}
      origin={origin}
    />
  );
}
