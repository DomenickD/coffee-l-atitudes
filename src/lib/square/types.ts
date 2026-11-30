// Square Catalog v2, Inventory v2, Orders v2 & Checkout API types + normalized storefront types

export interface SquareMoney {
  amount: number; // integer cents
  currency: string;
}

export interface RawSquareCategoryObject {
  type: "CATEGORY";
  id: string;
  category_data?: {
    name?: string;
  };
}

export interface RawSquareImageObject {
  type: "IMAGE";
  id: string;
  image_data?: {
    name?: string;
    url?: string;
    caption?: string;
  };
}

export interface RawSquareModifier {
  type: "MODIFIER";
  id: string;
  modifier_data?: {
    name?: string;
    price_money?: SquareMoney;
    ordinal?: number;
  };
}

export interface RawSquareModifierListObject {
  type: "MODIFIER_LIST";
  id: string;
  modifier_list_data?: {
    name?: string;
    selection_type?: "SINGLE" | "MULTIPLE";
    modifiers?: RawSquareModifier[];
  };
}

export interface RawSquareItemVariation {
  type: "ITEM_VARIATION";
  id: string;
  item_variation_data?: {
    item_id?: string;
    name?: string;
    sku?: string;
    pricing_type?: "FIXED_PRICING" | "VARIABLE_PRICING";
    price_money?: SquareMoney;
    ordinal?: number;
  };
}

export interface RawSquareModifierListInfo {
  modifier_list_id: string;
  min_selected_modifiers?: number;
  max_selected_modifiers?: number;
  enabled?: boolean;
}

export interface RawSquareCustomAttributeValue {
  string_value?: string;
  boolean_value?: boolean;
  number_value?: string;
}

export interface RawSquareItemObject {
  type: "ITEM";
  id: string;
  is_deleted?: boolean;
  custom_attribute_values?: Record<string, RawSquareCustomAttributeValue>;
  item_data?: {
    name?: string;
    description?: string;
    description_plaintext?: string;
    category_id?: string;
    categories?: Array<{ id: string }>;
    image_ids?: string[];
    modifier_list_info?: RawSquareModifierListInfo[];
    variations?: RawSquareItemVariation[];
  };
}

export type RawSquareCatalogObject =
  | RawSquareCategoryObject
  | RawSquareImageObject
  | RawSquareModifierListObject
  | RawSquareItemObject;

export interface RawSquareInventoryCount {
  catalog_object_id: string;
  state: string;
  quantity: string;
  location_id?: string;
}

export interface RawSquareCatalogFixture {
  metadata?: {
    source?: string;
    squareVersion?: string;
    locationId?: string;
    locationName?: string;
    updatedAt?: string;
  };
  objects: RawSquareCatalogObject[];
  inventoryCounts?: RawSquareInventoryCount[];
}

// --- Normalized Storefront Models ---

export type StorefrontCategorySlug =
  | "bagged-coffee"
  | "subscriptions"
  | "merch"
  | "cafe-menu";

export type InventoryStatus = "IN_STOCK" | "LOW_STOCK" | "SOLD_OUT";

export type FulfillmentScope = "SHIPPABLE" | "PICKUP_ONLY";

export interface NormalizedVariation {
  id: string; // Square ITEM_VARIATION ID
  name: string;
  sku: string | null;
  priceCents: number;
  currency: string;
  stockQuantity: number | null; // null means untracked / made-to-order (café)
  inventoryStatus: InventoryStatus;
}

export interface NormalizedModifier {
  id: string; // Square MODIFIER ID
  name: string;
  priceCents: number;
}

export interface NormalizedModifierList {
  id: string; // Square MODIFIER_LIST ID
  name: string;
  selectionType: "SINGLE" | "MULTIPLE";
  required: boolean;
  modifiers: NormalizedModifier[];
}

export interface NormalizedProduct {
  id: string; // Square ITEM ID
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  priceCents: number; // default / lowest variation price
  imageUrl: string;
  images: string[];
  category: {
    slug: StorefrontCategorySlug;
    name: string;
  };
  squareCategoryNames: string[];
  menuSection: string | null; // e.g. "Coffee & Tea Beverages", "Morning Bites", etc.
  roastLevel: "Light" | "Medium" | "Dark" | "Decaf" | null;
  origin: string | null;
  badge: string | null;
  tastingNotes: string[];
  isFeatured: boolean;
  fulfillmentScope: FulfillmentScope;
  variations: NormalizedVariation[];
  modifierLists: NormalizedModifierList[];
  stockQuantity: number | null;
  inventoryStatus: InventoryStatus;
  inStock: boolean;
}

export interface CheckoutFulfillmentInput {
  type: "PICKUP" | "SHIPPING";
  pickupTime?: string;
  notes?: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
}

export interface NormalizedOrderLineItem {
  catalogObjectId: string; // ITEM_VARIATION ID
  itemId: string; // ITEM ID
  productSlug: string;
  productName: string;
  variationName: string;
  categorySlug: StorefrontCategorySlug;
  modifiers: Array<{
    id: string;
    name: string;
    listName: string;
    priceCents: number;
  }>;
  unitPriceCents: number;
  quantity: number;
  lineTotalCents: number;
  notes: string | null;
}

export interface ConfirmedOrderRecord {
  orderId: string;
  orderNumber: string;
  squareOrderId: string;
  paymentLinkId?: string;
  mode: "square-sandbox" | "square-production" | "fixture";
  status: "OPEN" | "PAID" | "COMPLETED";
  fulfillmentType: "PICKUP" | "SHIPPING";
  pickupTime: string | null;
  pickupLocation: string;
  pickupNotes: string | null;
  customerName: string;
  customerEmail: string;
  items: NormalizedOrderLineItem[];
  subtotalCents: number;
  shippingCents: number;
  taxCents: number;
  totalCents: number;
  createdAt: string;
}
