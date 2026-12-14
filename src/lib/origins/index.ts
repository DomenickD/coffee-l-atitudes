import { getCatalog } from "@/lib/square/catalog";
import { NormalizedProduct } from "@/lib/square/types";
import { ORIGINS_DATA } from "./data";
import { distanceToTampaMiles } from "./parser";
import { EnrichedOrigin, Origin } from "./types";

export * from "./types";
export * from "./parser";
export { ORIGINS_DATA } from "./data";

export function enrichOrigin(
  origin: Origin,
  catalogProducts: NormalizedProduct[]
): EnrichedOrigin {
  const products = catalogProducts.filter((p) =>
    origin.squareItemIds.includes(p.id)
  );
  const inStockProducts = products.filter((p) => p.inStock);
  const primaryProduct = inStockProducts[0] || products[0] || null;
  const hasInStockProduct = inStockProducts.length > 0;
  const isOutOfSeason = !hasInStockProduct;

  return {
    ...origin,
    id: origin.id || `origin-${origin.slug}`,
    regionName: origin.region,
    coordinates: { lat: origin.lat, lng: origin.lng },
    farmDetails: {
      altitude: origin.altitudeFt
        ? `${origin.altitudeFt.toLocaleString()} ft`
        : undefined,
      process: origin.process,
      varietal: origin.variety,
    },
    matchingProductIds: origin.squareItemIds,
    distanceToTampaMiles: distanceToTampaMiles(origin.lat, origin.lng),
    products,
    primaryProduct,
    hasInStockProduct,
    isOutOfSeason,
  };
}

/**
 * Returns only verified origins enriched with live Square product & stock data.
 */
export async function getVerifiedOrigins(catalog?: NormalizedProduct[]): Promise<EnrichedOrigin[]> {
  const products = catalog ?? (await getCatalog()).products;
  return ORIGINS_DATA.filter((o) => o.verified).map((o) =>
    enrichOrigin(o, products)
  );
}

export async function getFeaturedOrigins(): Promise<EnrichedOrigin[]> {
  const all = await getVerifiedOrigins();
  return all.filter((o) => o.featured);
}

export async function getOriginBySlug(
  slug: string
): Promise<EnrichedOrigin | null> {
  const origin = ORIGINS_DATA.find((o) => o.verified && o.slug === slug);
  if (!origin) return null;
  const { products } = await getCatalog();
  return enrichOrigin(origin, products);
}

export async function getOriginForProduct(
  squareItemId: string
): Promise<EnrichedOrigin | null> {
  const origin = ORIGINS_DATA.find(
    (o) => o.verified && o.squareItemIds.includes(squareItemId)
  );
  if (!origin) return null;
  const { products } = await getCatalog();
  return enrichOrigin(origin, products);
}

/**
 * Helper map: squareItemId -> { slug, country, region, continent }
 * Used for Shop catalog origin filtering without duplicating logic.
 */
export function buildOriginLookupBySquareItemId(): Record<
  string,
  { slug: string; country: string; region: string; continent: Origin["continent"] }
> {
  const lookup: Record<
    string,
    { slug: string; country: string; region: string; continent: Origin["continent"] }
  > = {};
  for (const origin of ORIGINS_DATA) {
    if (!origin.verified) continue;
    for (const itemId of origin.squareItemIds) {
      lookup[itemId] = {
        slug: origin.slug,
        country: origin.country,
        region: origin.region,
        continent: origin.continent,
      };
    }
  }
  return lookup;
}
