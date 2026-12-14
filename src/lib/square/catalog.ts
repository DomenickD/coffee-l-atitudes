import rawFixture from "../../../fixtures/square-catalog.json";
import {
  MONTHLY_FEATURED_OFFERINGS,
  MonthlyFeaturedOfferingEntry,
} from "@/config/siteConfig";
import { isSquareConfigured, squareFetch } from "./client";
import {
  fetchSquareInventoryCounts,
  indexInventoryCounts,
  VariationInventoryInfo,
} from "./inventory";
import {
  InventoryStatus,
  NormalizedModifier,
  NormalizedModifierList,
  NormalizedProduct,
  NormalizedVariation,
  RawSquareCatalogFixture,
  RawSquareCatalogObject,
  RawSquareCategoryObject,
  RawSquareImageObject,
  RawSquareItemObject,
  RawSquareModifierListObject,
  StorefrontCategorySlug,
} from "./types";

const CAFE_CATEGORY_ORDER = [
  "Coffee & Tea Beverages",
  "Beverages",
  "Cafe-Specials",
  "Morning Bites",
  "Afternoon Bites",
  "Desserts",
];

const CAFE_CATEGORY_SET = new Set(
  CAFE_CATEGORY_ORDER.map((c) => c.toLowerCase())
);

const CATEGORY_DISPLAY_NAMES: Record<StorefrontCategorySlug, string> = {
  "bagged-coffee": "Bagged Coffee",
  subscriptions: "Subscriptions & Samplers",
  merch: "Merch & Brewing Gear",
  "cafe-menu": "Café Menu",
};

export function slugifyProductName(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/["'’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function resolveCategoryAndRoast(
  itemName: string,
  categoryNames: string[]
): {
  categorySlug: StorefrontCategorySlug;
  menuSection: string | null;
  roastLevel: NormalizedProduct["roastLevel"];
} {
  const lowerNames = categoryNames.map((n) => n.toLowerCase().trim());
  const lowerItem = itemName.toLowerCase();

  // 1. Check Café categories first — café items belong on /menu, not /shop
  const cafeMatchIdx = categoryNames.findIndex((n) =>
    CAFE_CATEGORY_SET.has(n.toLowerCase().trim())
  );
  if (cafeMatchIdx !== -1) {
    return {
      categorySlug: "cafe-menu",
      menuSection: categoryNames[cafeMatchIdx],
      roastLevel: null,
    };
  }

  // 2. Determine roast level (Decaf takes priority via tag or item name)
  let roastLevel: NormalizedProduct["roastLevel"] = null;
  if (
    lowerItem.includes("decaf") ||
    lowerNames.some((n) => n.includes("decaf"))
  ) {
    roastLevel = "Decaf";
  } else if (lowerNames.some((n) => n.includes("light roast") || n === "light")) {
    roastLevel = "Light";
  } else if (
    lowerNames.some((n) => n.includes("medium roast") || n === "medium")
  ) {
    roastLevel = "Medium";
  } else if (lowerNames.some((n) => n.includes("dark roast") || n === "dark")) {
    roastLevel = "Dark";
  }

  // 3. Subscriptions / Samplers / Holiday Boxes
  if (
    lowerNames.some(
      (n) =>
        n.includes("subscription") ||
        n.includes("sampler") ||
        n.includes("holiday") ||
        n.includes("gift box")
    ) ||
    lowerItem.includes("subscription") ||
    lowerItem.includes("sampler") ||
    lowerItem.includes("holiday")
  ) {
    return {
      categorySlug: "subscriptions",
      menuSection: null,
      roastLevel,
    };
  }

  // 4. Merchandise
  if (
    lowerNames.some(
      (n) =>
        n.includes("merch") ||
        n.includes("equipment") ||
        n.includes("gear") ||
        n.includes("apparel")
    )
  ) {
    return {
      categorySlug: "merch",
      menuSection: null,
      roastLevel: null,
    };
  }

  // 5. Default to Bagged Coffee (Bag Coffee, Light/Medium/Dark Roast, etc.)
  return {
    categorySlug: "bagged-coffee",
    menuSection: null,
    roastLevel,
  };
}

function summarizeInventory(
  variations: NormalizedVariation[]
): { stockQuantity: number | null; status: InventoryStatus; inStock: boolean } {
  if (variations.length === 0) {
    return { stockQuantity: 0, status: "SOLD_OUT", inStock: false };
  }

  const tracked = variations.filter((v) => v.stockQuantity !== null);
  if (tracked.length === 0) {
    return { stockQuantity: null, status: "IN_STOCK", inStock: true };
  }

  const totalQty = tracked.reduce((sum, v) => sum + (v.stockQuantity ?? 0), 0);
  const anyInStock = variations.some((v) => v.inventoryStatus !== "SOLD_OUT");
  if (!anyInStock || totalQty <= 0) {
    return { stockQuantity: 0, status: "SOLD_OUT", inStock: false };
  }

  const defaultVar = variations[0];
  if (defaultVar.inventoryStatus === "LOW_STOCK" || totalQty <= 5) {
    return {
      stockQuantity: defaultVar.stockQuantity ?? totalQty,
      status: "LOW_STOCK",
      inStock: true,
    };
  }

  return { stockQuantity: totalQty, status: "IN_STOCK", inStock: true };
}

/**
 * Pure normalization function turning raw Square Catalog objects + inventory map
 * into storefront NormalizedProduct[]. Easy to unit test and shared between
 * live Square API and fixture JSON mode.
 */
export function normalizeSquareCatalog(
  objects: RawSquareCatalogObject[],
  inventoryByVariation: Map<string, VariationInventoryInfo>
): NormalizedProduct[] {
  const categoriesById = new Map<string, string>();
  const imagesById = new Map<string, string>();
  const modifierListsById = new Map<string, NormalizedModifierList>();
  const items: RawSquareItemObject[] = [];

  for (const obj of objects) {
    if (obj.type === "CATEGORY") {
      const cat = obj as RawSquareCategoryObject;
      if (cat.category_data?.name) {
        categoriesById.set(cat.id, cat.category_data.name);
      }
    } else if (obj.type === "IMAGE") {
      const img = obj as RawSquareImageObject;
      if (img.image_data?.url) {
        imagesById.set(img.id, img.image_data.url);
      }
    } else if (obj.type === "MODIFIER_LIST") {
      const ml = obj as RawSquareModifierListObject;
      const modifiers: NormalizedModifier[] = (
        ml.modifier_list_data?.modifiers || []
      )
        .slice()
        .sort(
          (a, b) =>
            (a.modifier_data?.ordinal ?? 0) - (b.modifier_data?.ordinal ?? 0)
        )
        .map((m) => ({
          id: m.id,
          name: m.modifier_data?.name || "Option",
          priceCents: m.modifier_data?.price_money?.amount ?? 0,
        }));

      modifierListsById.set(ml.id, {
        id: ml.id,
        name: ml.modifier_list_data?.name || "Options",
        selectionType: ml.modifier_list_data?.selection_type || "SINGLE",
        required: false,
        modifiers,
      });
    } else if (obj.type === "ITEM" && !obj.is_deleted) {
      items.push(obj as RawSquareItemObject);
    }
  }

  const usedSlugs = new Set<string>();
  const products: NormalizedProduct[] = [];

  for (const item of items) {
    const data = item.item_data;
    if (!data?.name) continue;

    // Resolve category names (supports both legacy category_id and v2 categories array)
    const catIds = new Set<string>();
    if (data.category_id) catIds.add(data.category_id);
    for (const c of data.categories || []) {
      if (c.id) catIds.add(c.id);
    }
    const squareCategoryNames = Array.from(catIds)
      .map((id) => categoriesById.get(id))
      .filter((n): n is string => Boolean(n));

    const { categorySlug, menuSection, roastLevel } = resolveCategoryAndRoast(
      data.name,
      squareCategoryNames
    );

    // Resolve images
    const images = (data.image_ids || [])
      .map((id) => imagesById.get(id))
      .filter((u): u is string => Boolean(u));
    const imageUrl = images[0] || "/images/bag-nicaragua.svg";

    // Resolve variations + inventory
    const variations: NormalizedVariation[] = (data.variations || []).map(
      (v) => {
        const inv = inventoryByVariation.get(v.id);
        return {
          id: v.id,
          name: v.item_variation_data?.name || "Regular",
          sku: v.item_variation_data?.sku || null,
          priceCents: v.item_variation_data?.price_money?.amount ?? 0,
          currency: v.item_variation_data?.price_money?.currency || "USD",
          stockQuantity: inv ? inv.quantity : null,
          inventoryStatus: inv ? inv.status : "IN_STOCK",
        };
      }
    );

    if (variations.length === 0) continue;

    // Resolve modifier lists (Grind Size, Milk Preference, etc.)
    const modifierLists: NormalizedModifierList[] = (
      data.modifier_list_info || []
    )
      .filter((info) => info.enabled !== false)
      .map((info) => {
        const base = modifierListsById.get(info.modifier_list_id);
        if (!base) return null;
        const isGrind = base.name.toLowerCase().includes("grind");
        const required =
          (info.min_selected_modifiers ?? 0) >= 1 || isGrind;
        return {
          ...base,
          required,
        };
      })
      .filter((ml): ml is NormalizedModifierList => Boolean(ml));

    // Custom attributes (optional metadata from Square or fixture)
    const attrs = item.custom_attribute_values || {};
    const origin = attrs.origin?.string_value || null;
    const badge = attrs.badge?.string_value || null;
    const isFeatured = Boolean(attrs.featured?.boolean_value);
    const tastingNotes = attrs.tasting_notes?.string_value
      ? attrs.tasting_notes.string_value
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

    const description =
      data.description_plaintext || data.description || "";
    const firstSentence =
      description.split(/(?<=[.!?])\s+/)[0]?.slice(0, 120) || description;

    // Generate unique stable slug
    let slug = slugifyProductName(data.name);
    if (usedSlugs.has(slug)) {
      slug = `${slug}-${item.id.slice(-4).toLowerCase()}`;
    }
    usedSlugs.add(slug);

    const invSummary = summarizeInventory(variations);

    products.push({
      id: item.id,
      slug,
      name: data.name,
      subtitle: firstSentence,
      description,
      priceCents: variations[0].priceCents,
      imageUrl,
      images: images.length > 0 ? images : [imageUrl],
      category: {
        slug: categorySlug,
        name: CATEGORY_DISPLAY_NAMES[categorySlug],
      },
      squareCategoryNames,
      menuSection,
      roastLevel,
      origin,
      badge,
      tastingNotes,
      isFeatured,
      fulfillmentScope:
        categorySlug === "cafe-menu" ? "PICKUP_ONLY" : "SHIPPABLE",
      variations,
      modifierLists,
      stockQuantity: invSummary.stockQuantity,
      inventoryStatus: invSummary.status,
      inStock: invSummary.inStock,
    });
  }

  return products;
}

async function fetchLiveSquareCatalogObjects(): Promise<
  RawSquareCatalogObject[]
> {
  const allObjects: RawSquareCatalogObject[] = [];
  let cursor: string | undefined = undefined;

  do {
    const query = new URLSearchParams({
      types: "ITEM,CATEGORY,MODIFIER_LIST,IMAGE",
    });
    if (cursor) query.set("cursor", cursor);

    const data = await squareFetch<{
      objects?: RawSquareCatalogObject[];
      cursor?: string;
    }>(`/v2/catalog/list?${query.toString()}`, {
      method: "GET",
      tags: ["catalog"],
      revalidate: 300, // 5 min + immediate invalidation via /api/square/webhook
    });

    if (Array.isArray(data.objects)) {
      allObjects.push(...data.objects);
    }
    cursor = data.cursor;
  } while (cursor);

  return allObjects;
}

/**
 * Fetches the full normalized catalog from Square (when credentials are set)
 * or from /fixtures/square-catalog.json (when credentials are absent).
 */
export async function getCatalog(): Promise<{
  products: NormalizedProduct[];
  source: "square" | "fixture";
}> {
  if (isSquareConfigured()) {
    try {
      const objects = await fetchLiveSquareCatalogObjects();
      const variationIds: string[] = [];
      for (const obj of objects) {
        if (obj.type === "ITEM" && obj.item_data?.variations) {
          for (const v of obj.item_data.variations) {
            variationIds.push(v.id);
          }
        }
      }
      const inventoryMap = await fetchSquareInventoryCounts(variationIds);
      return {
        products: normalizeSquareCatalog(objects, inventoryMap),
        source: "square",
      };
    } catch (error) {
      console.error(
        "Square API catalog fetch failed, falling back to fixture:",
        error
      );
    }
  }

  const fixture = rawFixture as RawSquareCatalogFixture;
  const inventoryMap = indexInventoryCounts(fixture.inventoryCounts || []);
  return {
    products: normalizeSquareCatalog(fixture.objects, inventoryMap),
    source: "fixture",
  };
}

export async function getShopProducts(): Promise<NormalizedProduct[]> {
  const { products } = await getCatalog();
  return products.filter((p) => p.category.slug !== "cafe-menu");
}

export async function getCafeMenuProducts(): Promise<{
  products: NormalizedProduct[];
  sections: Array<{ title: string; slug: string; items: NormalizedProduct[] }>;
}> {
  const { products } = await getCatalog();
  const cafeItems = products.filter((p) => p.category.slug === "cafe-menu");

  const sectionMap = new Map<string, NormalizedProduct[]>();
  for (const item of cafeItems) {
    const key = item.menuSection || "Coffee & Tea Beverages";
    const list = sectionMap.get(key) || [];
    list.push(item);
    sectionMap.set(key, list);
  }

  const sections = Array.from(sectionMap.entries())
    .sort(([a], [b]) => {
      const idxA = CAFE_CATEGORY_ORDER.findIndex(
        (c) => c.toLowerCase() === a.toLowerCase()
      );
      const idxB = CAFE_CATEGORY_ORDER.findIndex(
        (c) => c.toLowerCase() === b.toLowerCase()
      );
      const rankA = idxA === -1 ? 99 : idxA;
      const rankB = idxB === -1 ? 99 : idxB;
      return rankA - rankB;
    })
    .map(([title, items]) => ({
      title,
      slug: slugifyProductName(title),
      items,
    }));

  return { products: cafeItems, sections };
}

export async function getFeaturedProducts(
  limit = 6
): Promise<NormalizedProduct[]> {
  const { products } = await getCatalog();
  const featured = products.filter((p) => p.isFeatured);
  return (featured.length > 0 ? featured : products).slice(0, limit);
}

export interface ResolvedMonthlyFeaturedItem {
  slot: MonthlyFeaturedOfferingEntry["slot"];
  categoryBadge: MonthlyFeaturedOfferingEntry["categoryBadge"];
  isPlaceholder: boolean;
  product: NormalizedProduct;
}

/**
 * Resolves the strictly 3-slot "This Month's Featured Offering" showcase
 * (1 Bag of Coffee, 1 Food Special, 1 Drink) against the Square/fixture
 * catalog, with clean fallback data so the 3-card layout never breaks.
 */
export async function getMonthlyFeaturedOfferings(catalog?: NormalizedProduct[]): Promise<
  ResolvedMonthlyFeaturedItem[]
> {
  const products = catalog ?? (await getCatalog()).products;

  return MONTHLY_FEATURED_OFFERINGS.map((entry) => {
    const matched = products.find((p) => p.slug === entry.productSlug);

    if (matched) {
      return {
        slot: entry.slot,
        categoryBadge: entry.categoryBadge,
        isPlaceholder: entry.isPlaceholder,
        product: {
          ...matched,
          name: entry.overrideName || matched.name,
          description: entry.overrideDescription || matched.description,
          imageUrl: entry.overrideImageUrl || matched.imageUrl,
        },
      };
    }

    const isCafe = entry.slot !== "coffee_bag";
    const fallbackProduct: NormalizedProduct = {
      id: `PLACEHOLDER_${entry.slot.toUpperCase()}`,
      slug: entry.productSlug,
      name: entry.overrideName || entry.fallback.name,
      subtitle: entry.fallback.subtitle,
      description: entry.overrideDescription || entry.fallback.description,
      priceCents: entry.fallback.priceCents,
      imageUrl: entry.overrideImageUrl || entry.fallback.imageUrl,
      images: [entry.overrideImageUrl || entry.fallback.imageUrl],
      category: {
        slug: isCafe ? "cafe-menu" : "bagged-coffee",
        name: isCafe ? "Café Menu" : "Bagged Coffee",
      },
      squareCategoryNames: [],
      menuSection: isCafe ? entry.categoryBadge : null,
      roastLevel: entry.fallback.roastLevel,
      origin: entry.fallback.origin,
      badge: entry.categoryBadge,
      tastingNotes: entry.fallback.tastingNotes,
      isFeatured: true,
      fulfillmentScope: isCafe ? "PICKUP_ONLY" : "SHIPPABLE",
      variations: [
        {
          id: `VAR_PLACEHOLDER_${entry.slot.toUpperCase()}`,
          name: isCafe ? "Regular" : "12oz Bag",
          sku: null,
          priceCents: entry.fallback.priceCents,
          currency: "USD",
          stockQuantity: null,
          inventoryStatus: "IN_STOCK",
        },
      ],
      modifierLists: [],
      stockQuantity: null,
      inventoryStatus: "IN_STOCK",
      inStock: true,
    };

    return {
      slot: entry.slot,
      categoryBadge: entry.categoryBadge,
      isPlaceholder: entry.isPlaceholder,
      product: fallbackProduct,
    };
  });
}

export async function getProductBySlug(
  slug: string
): Promise<NormalizedProduct | null> {
  const { products } = await getCatalog();
  return (
    products.find(
      (p) => p.slug === slug || p.id === slug
    ) || null
  );
}

export async function getSimilarProducts(
  product: NormalizedProduct,
  limit = 4
): Promise<NormalizedProduct[]> {
  const { products } = await getCatalog();
  return products
    .filter(
      (p) =>
        p.id !== product.id &&
        p.category.slug === product.category.slug &&
        p.inStock
    )
    .sort((a, b) => {
      const sameRoastA = a.roastLevel === product.roastLevel ? 0 : 1;
      const sameRoastB = b.roastLevel === product.roastLevel ? 0 : 1;
      return sameRoastA - sameRoastB;
    })
    .slice(0, limit);
}
