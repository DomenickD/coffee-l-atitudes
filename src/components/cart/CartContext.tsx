"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { TAX_RATE } from "@/lib/pricing";
import {
  FLAT_SHIPPING_RATE_CENTS,
  FREE_SHIPPING_THRESHOLD_CENTS,
} from "@/lib/square/client";
import { FulfillmentScope, StorefrontCategorySlug } from "@/lib/square/types";

export interface CartModifierSelection {
  id: string;
  name: string;
  listId: string;
  listName: string;
  priceCents: number;
}

export interface CartItem {
  key: string;
  catalogObjectId: string; // Square ITEM_VARIATION ID
  itemId: string; // Square ITEM ID
  productSlug: string;
  name: string;
  variationName: string;
  categorySlug: StorefrontCategorySlug;
  fulfillmentScope: FulfillmentScope;
  imageUrl: string;
  unitPriceCents: number;
  quantity: number;
  modifiers: CartModifierSelection[];
}

export interface AddToCartPayload {
  catalogObjectId: string;
  itemId: string;
  productSlug: string;
  name: string;
  variationName: string;
  categorySlug: StorefrontCategorySlug;
  fulfillmentScope: FulfillmentScope;
  imageUrl: string;
  unitPriceCents: number;
  quantity?: number;
  modifiers?: CartModifierSelection[];
}

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  fulfillmentType: "SHIPPING" | "PICKUP";
  setFulfillmentType: (type: "SHIPPING" | "PICKUP") => void;
  itemCount: number;
  subtotalCents: number;
  shippingCents: number;
  freeShippingRemainingCents: number;
  taxCents: number;
  totalCents: number;
  hasCafeItems: boolean;
  hasShippableItems: boolean;
  isMixedCart: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (payload: AddToCartPayload) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  removeCafeItems: () => void;
  clearCart: () => void;
}

const STORAGE_KEY = "coffee-latitudes-cart-v2";
const FULFILLMENT_STORAGE_KEY = "coffee-latitudes-fulfillment-v2";

const CartContext = createContext<CartContextValue | null>(null);

function makeItemKey(
  catalogObjectId: string,
  modifiers: CartModifierSelection[]
): string {
  const modIds = modifiers
    .map((m) => m.id)
    .sort()
    .join(",");
  return `${catalogObjectId}::${modIds}`;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [fulfillmentType, setFulfillmentType] = useState<"SHIPPING" | "PICKUP">(
    "SHIPPING"
  );
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartItem[];
        if (Array.isArray(parsed)) {
          const valid = parsed.filter(
            (i) => i && typeof i.catalogObjectId === "string" && i.quantity > 0
          );
          setItems(valid);
        }
      }
      const savedFulfillment = window.localStorage.getItem(
        FULFILLMENT_STORAGE_KEY
      );
      if (savedFulfillment === "PICKUP" || savedFulfillment === "SHIPPING") {
        setFulfillmentType(savedFulfillment);
      }
    } catch {
      // Ignore storage errors (private mode / blocked storage)
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
  }, [items, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(FULFILLMENT_STORAGE_KEY, fulfillmentType);
    } catch {
      // Ignore storage errors
    }
  }, [fulfillmentType, hydrated]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);
  const toggleCart = useCallback(() => setIsOpen((prev) => !prev), []);

  const addItem = useCallback((payload: AddToCartPayload) => {
    const qty = Math.max(1, Math.min(50, payload.quantity ?? 1));
    const modifiers = payload.modifiers ?? [];
    const key = makeItemKey(payload.catalogObjectId, modifiers);

    // If adding a café menu item, automatically default fulfillment to Store Pickup
    if (payload.fulfillmentScope === "PICKUP_ONLY") {
      setFulfillmentType("PICKUP");
    }

    setItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key
            ? { ...item, quantity: Math.min(50, item.quantity + qty) }
            : item
        );
      }
      return [
        ...prev,
        {
          key,
          catalogObjectId: payload.catalogObjectId,
          itemId: payload.itemId,
          productSlug: payload.productSlug,
          name: payload.name,
          variationName: payload.variationName,
          categorySlug: payload.categorySlug,
          fulfillmentScope: payload.fulfillmentScope,
          imageUrl: payload.imageUrl,
          unitPriceCents: payload.unitPriceCents,
          quantity: qty,
          modifiers,
        },
      ];
    });
    setIsOpen(true);
  }, []);

  const updateQuantity = useCallback((key: string, quantity: number) => {
    setItems((prev) => {
      if (quantity <= 0) {
        return prev.filter((item) => item.key !== key);
      }
      return prev.map((item) =>
        item.key === key
          ? { ...item, quantity: Math.min(50, quantity) }
          : item
      );
    });
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const removeCafeItems = useCallback(() => {
    setItems((prev) =>
      prev.filter((item) => item.fulfillmentScope !== "PICKUP_ONLY")
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totals = useMemo(() => {
    const itemCount = items.reduce((acc, item) => acc + item.quantity, 0);
    const subtotalCents = items.reduce(
      (acc, item) => acc + item.unitPriceCents * item.quantity,
      0
    );
    const hasCafeItems = items.some(
      (i) => i.fulfillmentScope === "PICKUP_ONLY"
    );
    const hasShippableItems = items.some(
      (i) => i.fulfillmentScope === "SHIPPABLE"
    );
    const isMixedCart = hasCafeItems && hasShippableItems;

    const effectiveShippingCents =
      items.length === 0 || fulfillmentType === "PICKUP"
        ? 0
        : subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS
          ? 0
          : FLAT_SHIPPING_RATE_CENTS;

    const freeShippingRemainingCents = Math.max(
      0,
      FREE_SHIPPING_THRESHOLD_CENTS - subtotalCents
    );

    const taxCents = Math.round(subtotalCents * TAX_RATE);
    const totalCents = subtotalCents + effectiveShippingCents + taxCents;

    return {
      itemCount,
      subtotalCents,
      shippingCents: effectiveShippingCents,
      freeShippingRemainingCents,
      taxCents,
      totalCents,
      hasCafeItems,
      hasShippableItems,
      isMixedCart,
    };
  }, [items, fulfillmentType]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      isOpen,
      fulfillmentType,
      setFulfillmentType,
      ...totals,
      openCart,
      closeCart,
      toggleCart,
      addItem,
      updateQuantity,
      removeItem,
      removeCafeItems,
      clearCart,
    }),
    [
      items,
      isOpen,
      fulfillmentType,
      totals,
      openCart,
      closeCart,
      toggleCart,
      addItem,
      updateQuantity,
      removeItem,
      removeCafeItems,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return ctx;
}
