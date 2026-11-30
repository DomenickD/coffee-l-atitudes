import {
  getSquareLocationId,
  isSquareConfigured,
  squareFetch,
} from "./client";
import { InventoryStatus, RawSquareInventoryCount } from "./types";

export const LOW_STOCK_THRESHOLD = 5;

export interface VariationInventoryInfo {
  quantity: number | null;
  status: InventoryStatus;
}

export function deriveInventoryStatus(
  quantity: number | null,
  rawState?: string
): InventoryStatus {
  if (rawState === "SOLD_OUT" || rawState === "NONE") {
    return "SOLD_OUT";
  }
  if (quantity === null) {
    // Untracked inventory (e.g. made-to-order café drinks) defaults to IN_STOCK
    return "IN_STOCK";
  }
  if (quantity <= 0) {
    return "SOLD_OUT";
  }
  if (quantity <= LOW_STOCK_THRESHOLD) {
    return "LOW_STOCK";
  }
  return "IN_STOCK";
}

export function indexInventoryCounts(
  counts: RawSquareInventoryCount[]
): Map<string, VariationInventoryInfo> {
  const map = new Map<string, VariationInventoryInfo>();

  for (const count of counts) {
    const parsedQty = Number.parseFloat(count.quantity);
    const qty = Number.isFinite(parsedQty) ? Math.max(0, Math.floor(parsedQty)) : 0;
    const status = deriveInventoryStatus(qty, count.state);
    map.set(count.catalog_object_id, { quantity: qty, status });
  }

  return map;
}

/**
 * Retrieves live inventory counts from Square Inventory API v2 in batches of 100.
 */
export async function fetchSquareInventoryCounts(
  variationIds: string[]
): Promise<Map<string, VariationInventoryInfo>> {
  if (!isSquareConfigured() || variationIds.length === 0) {
    return new Map();
  }

  const locationId = getSquareLocationId();
  const counts: RawSquareInventoryCount[] = [];

  for (let i = 0; i < variationIds.length; i += 100) {
    const batch = variationIds.slice(i, i + 100);
    const data = await squareFetch<{ counts?: RawSquareInventoryCount[] }>(
      "/v2/inventory/counts/batch-retrieve",
      {
        method: "POST",
        body: {
          catalog_object_ids: batch,
          location_ids: [locationId],
        },
      }
    );
    if (Array.isArray(data.counts)) {
      counts.push(...data.counts);
    }
  }

  return indexInventoryCounts(counts);
}
