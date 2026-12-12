/**
 * Centralized Client Configuration & Phase 2 Asset Scaffolds
 * ---------------------------------------------------------------------------
 * All pending client toggles, copy flags, and incoming asset slots from the
 * December 7–11, 2026 review (james@coffeelatitudes.com) live in this single
 * file so Phase 2 requires zero structural refactoring.
 *
 * Search for `TODO(client-asset):` to locate every slot awaiting final assets
 * or confirmation from James and Olga.
 */

export interface HeroCtaItem {
  id: "shop-all-coffee" | "order-local-pickup" | "about-us";
  position: "left" | "right" | "bottom";
  label: string;
  shortLabel: string;
  tagline: string;
  href: string;
  /** Optional preview image while using temporary pointing frames */
  previewImageSrc?: string;
}

export interface HeroConfig {
  /**
   * TODO(client-asset): Replace with the final Olga & James pointing hero photo
   * at `/images/hero-olga-james.webp` and set `isPlaceholderImage: false` and
   * `useDirectionalPreviewFrames: false`.
   */
  imageSrc: string;
  imageAlt: string;
  isPlaceholderImage: boolean;
  /**
   * While true (placeholder mode), hovering/focusing a CTA subtly swaps between
   * existing pointing frames. Flip to `false` once `hero-olga-james.webp` lands
   * so the single photo of Olga & James pointing to all 3 targets stays fixed.
   */
  useDirectionalPreviewFrames: boolean;
  /**
   * TODO(client-asset): Confirm with James & Julio whether
   * "Be Bold, Be Light, Be What You Want" stays in the hero above the
   * "Why Coffee Latitudes" section (`true`) or moves into the "Why Coffee
   * Latitudes" section header (`false`).
   */
  keepBeBoldHeadline: boolean;
  beBoldHeadline: string;
  eyebrow: string;
  ctas: {
    left: HeroCtaItem;
    right: HeroCtaItem;
    bottomCenter: HeroCtaItem;
  };
}

export const HERO_CONFIG: HeroConfig = {
  // TODO(client-asset): Swap to "/images/hero-olga-james.webp" once James & Olga send their final photo.
  imageSrc: "/images/6oclock.png",
  imageAlt:
    "Coffee Latitudes founders pointing to Shop All Coffee, Order Local Pick-Up, and About Us",
  isPlaceholderImage: true,
  useDirectionalPreviewFrames: true,
  // TODO(client-asset): Toggle to `false` if James/Julio decide to move this headline into "Why Coffee Latitudes".
  keepBeBoldHeadline: true,
  beBoldHeadline: "Be Bold, Be Light, Be What You Want",
  eyebrow: "23.5° N — 23.5° S • Tampa Roastery & Specialty Café",
  ctas: {
    left: {
      id: "shop-all-coffee",
      position: "left",
      label: "Shop All Coffee",
      shortLabel: "Shop All Coffee",
      tagline: "Single-origin bags, blends, decaf & subscriptions roasted fresh",
      href: "/shop",
      previewImageSrc: "/images/8%20oclock.png",
    },
    right: {
      id: "order-local-pickup",
      position: "right",
      label: "Order Local Pick-Up",
      shortLabel: "Order Local Pick-Up",
      tagline: "Cuban coffee, espresso & fresh bites ready at our Tampa bar",
      href: "/menu#pickup",
      previewImageSrc: "/images/4oclock.png",
    },
    bottomCenter: {
      id: "about-us",
      position: "bottom",
      label: "About Us",
      shortLabel: "About Us",
      tagline: "Meet James & Olga • 30+ years of specialty coffee craft",
      href: "/about",
      previewImageSrc: "/images/6oclock.png",
    },
  },
};

export interface HomeConfig {
  /**
   * TODO(client-asset): James is confirming whether to keep or hide the
   * "Current Harvest Lots Across the Bean Belt" block below the Origins map.
   * Set to `false` to hide it in one line.
   */
  showHarvestLotsSection: boolean;
  /**
   * Wholesale section ("Need coffee for your church, office...") was removed
   * from the Home page per client feedback. The component remains archived at
   * `src/components/home/WholesaleInquiryForm.tsx`.
   */
  showWholesaleHomeSection: boolean;
}

export const HOME_CONFIG: HomeConfig = {
  // TODO(client-asset): Confirm with James whether to keep `showHarvestLotsSection` enabled.
  showHarvestLotsSection: true,
  showWholesaleHomeSection: false,
};

export interface NavConfig {
  /**
   * TODO(client-asset): Defaults to `false` per client request ("Remove the
   * wholesale link"). Flip to `true` if Julio's question #4 requests keeping it.
   */
  showWholesaleFooterLink: boolean;
}

export const NAV_CONFIG: NavConfig = {
  // TODO(client-asset): Confirm Julio's question #4 on the footer wholesale link.
  showWholesaleFooterLink: false,
};

export const WHY_COFFEE_LATITUDES_CONTENT = {
  eyebrow: "Our Mission & Craft • Tampa, FL",
  heading: "Why Coffee Latitudes",
  tagline: "Celebrate the Moment It Hits Your Lips",
  lead: "Great specialty coffee should feel warm, transparent, and approachable—never intimidating.",
  body: "Founded by James Frank with over 30 years in specialty coffee and built alongside his wife Olga, Coffee Latitudes exists to bridge Tampa coffee lovers with dedicated family growers across the Bean Belt. Every harvest is cupped, profiled, and roasted in small batches right here on County Line Road—so whether you love bold dark espresso, bright floral light roasts, or smooth chemical-free decaf, you taste the place and the care in every cup.",
  highlights: [
    {
      title: "Direct Bean Belt Sourcing",
      description:
        "Traceable single-origin micro-lots selected from family farms and cooperatives between 23.5° N and 23.5° S.",
    },
    {
      title: "Small-Batch Tampa Roasting",
      description:
        "Each lot is test-cupped and custom-profiled in-house to unlock natural sweetness across light, medium, dark, and decaf roasts.",
    },
    {
      title: "Neighborhood Hospitality",
      description:
        "A welcoming New Tampa gathering spot for Cuban coffee, house-baked pastries, and unhurried conversation.",
    },
  ],
} as const;

export type MonthlyFeaturedSlot = "coffee_bag" | "food_special" | "beverage";

export interface MonthlyFeaturedOfferingEntry {
  slot: MonthlyFeaturedSlot;
  categoryBadge: "Coffee Bag" | "Food Special" | "Drink";
  /** Matches a Square/fixture product slug for live pricing, variants & cart */
  productSlug: string;
  /** Marked true until James confirms this month's specific featured picks */
  isPlaceholder: boolean;
  /** Optional display overrides (leave undefined to pull directly from catalog) */
  overrideName?: string;
  overrideDescription?: string;
  overrideImageUrl?: string;
  /** Fallback data if the linked slug is temporarily absent from Square */
  fallback: {
    name: string;
    subtitle: string;
    description: string;
    priceCents: number;
    imageUrl: string;
    href: string;
    tastingNotes: string[];
    roastLevel: "Light" | "Medium" | "Dark" | "Decaf" | null;
    origin: string | null;
  };
}

/**
 * Strictly 3-slot Monthly Featured Offering showcase:
 *   1. coffee_bag   — 1 Bag of Coffee
 *   2. food_special — 1 Food Special
 *   3. beverage     — 1 Drink / Beverage
 *
 * TODO(client-asset): Replace these 3 placeholder selections with James &
 * Olga's confirmed monthly coffee bag, food special, and signature beverage,
 * then set `isPlaceholder: false`.
 */
export const MONTHLY_FEATURED_OFFERINGS: [
  MonthlyFeaturedOfferingEntry,
  MonthlyFeaturedOfferingEntry,
  MonthlyFeaturedOfferingEntry,
] = [
  {
    slot: "coffee_bag",
    categoryBadge: "Coffee Bag",
    productSlug: "nicaragua-josefina-mario-yellows-2026",
    isPlaceholder: true,
    fallback: {
      name: "Nicaragua Josefina & Mario (Yellows)",
      subtitle: "Single-Origin Light Roast • 12oz Bag",
      description:
        "High-elevation Jinotega micro-lot carried down the mountain on horseback—bright yellow peach, white grape juice, and orange blossom.",
      priceCents: 2250,
      imageUrl: "/images/bag-nicaragua.svg",
      href: "/shop/nicaragua-josefina-mario-yellows-2026",
      tastingNotes: ["Yellow Peach", "White Grape", "Orange Blossom"],
      roastLevel: "Light",
      origin: "Jinotega, Nicaragua",
    },
  },
  {
    slot: "food_special",
    categoryBadge: "Food Special",
    productSlug: "house-made-ny-crumb-cake",
    isPlaceholder: true,
    fallback: {
      name: "House-Made NY Crumb Cake",
      subtitle: "Fresh-Baked Café Favorite • Local Pick-Up",
      description:
        "Warm, tender golden cake topped with thick cinnamon-butter streusel crumbs—baked fresh for Tampa mornings alongside your espresso.",
      priceCents: 495,
      imageUrl: "/images/cafe-crumbcake.svg",
      href: "/menu#desserts",
      tastingNotes: ["Cinnamon Streusel", "Warm Vanilla", "House-Baked"],
      roastLevel: null,
      origin: "Tampa Café Bakery",
    },
  },
  {
    slot: "beverage",
    categoryBadge: "Drink",
    productSlug: "cardamom-panela-latte",
    isPlaceholder: true,
    fallback: {
      name: "Cardamom Panela Latte",
      subtitle: "Seasonal Bar Creation • Hot or Iced",
      description:
        "Velvety double espresso steamed with aromatic green cardamom and unrefined Colombian panela cane sugar for warm caramel spice.",
      priceCents: 575,
      imageUrl: "/images/cafe-latte.svg",
      href: "/menu#cafe-specials",
      tastingNotes: ["Green Cardamom", "Panela Caramel", "Velvety Espresso"],
      roastLevel: null,
      origin: "Tampa Espresso Bar",
    },
  },
];

// ---------------------------------------------------------------------------
// Secondary Page Data-Driven Scaffolds (Phase 2 Drop-In Ready)
// ---------------------------------------------------------------------------

export interface MenuItemScaffold {
  id: string;
  slug: string;
  section:
    | "Coffee & Tea Beverages"
    | "Cafe-Specials"
    | "Morning Bites"
    | "Afternoon Bites"
    | "Desserts";
  name: string;
  description: string;
  priceCents: number;
  imageUrl: string;
  isPlaceholder: boolean;
}

export interface ShopItemScaffold {
  id: string;
  slug: string;
  category: "bagged-coffee" | "subscriptions" | "merch";
  title: string;
  roastLevel: "Light" | "Medium" | "Dark" | "Decaf" | null;
  tastingNotes: string[];
  variants: Array<{ label: string; priceCents: number }>;
  imageUrl: string;
  description: string;
  isPlaceholder: boolean;
}

export interface OriginStoryScaffold {
  id: string;
  slug: string;
  regionName: string;
  country: string;
  coordinates: { lat: number; lng: number };
  story: string[];
  farmDetails: {
    altitude?: string;
    process?: string;
    varietal?: string[];
  };
  matchingProductIds: string[];
  isPlaceholder: boolean;
}

export const CLIENT_CONTENT_SCAFFOLDS = {
  aboutUs: {
    /**
     * TODO(client-asset): Replace with Olga & James café portrait
     * (e.g. `/images/olga-james-about.webp`) and final couple bio copy.
     */
    foundersImageSrc: "/images/6oclock.png",
    foundersImageAlt: "James and Olga of Coffee Latitudes in Tampa, Florida",
    isPlaceholderPhoto: true,
    foundersHeadline: "Meet James & Olga",
    foundersSubheadline: "Family-Owned Roastery & Neighborhood Café in New Tampa",
    foundersBio:
      "Together, James and Olga created Coffee Latitudes to pair three decades of hands-on roasting expertise with genuine neighborhood warmth. Whether you stop in for a morning Cuban coffee on County Line Road or brew our single-origin beans at home, you are part of our family table.",
  },
  /**
   * TODO(client-asset): Populate with James's final Menu items (names, prices,
   * descriptions, photos) if overriding or extending the Square catalog fixture.
   */
  menuItemOverrides: [] as MenuItemScaffold[],
  /**
   * TODO(client-asset): Populate with James's final Shop items (photos, titles,
   * roast/tasting notes, weights/variants, prices) when ready.
   */
  shopItemOverrides: [] as ShopItemScaffold[],
  /**
   * TODO(client-asset): Populate with confirmed Origin stories, farm details,
   * and matching Square product IDs (e.g. Wush-Wush farm confirmation).
   */
  originStoryOverrides: [] as OriginStoryScaffold[],
};
