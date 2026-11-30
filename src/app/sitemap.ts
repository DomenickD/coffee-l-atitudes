import type { MetadataRoute } from "next";
import { getShopProducts } from "@/lib/square/catalog";
import { getVerifiedOrigins } from "@/lib/origins";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://www.coffeelatitudes.com"
  ).replace(/\/$/, "");

  const now = new Date();
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    { url: `${siteUrl}/shop`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${siteUrl}/origins`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${siteUrl}/menu`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${siteUrl}/events`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${siteUrl}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
  ];

  try {
    const [products, origins] = await Promise.all([
      getShopProducts(),
      getVerifiedOrigins(),
    ]);

    const productRoutes: MetadataRoute.Sitemap = products.map((product) => ({
      url: `${siteUrl}/shop/${product.slug}`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.8,
    }));

    const originRoutes: MetadataRoute.Sitemap = origins.map((origin) => ({
      url: `${siteUrl}/origins/${origin.slug}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    }));

    return [...staticRoutes, ...originRoutes, ...productRoutes];
  } catch {
    return staticRoutes;
  }
}
