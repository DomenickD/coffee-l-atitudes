// Env-driven Square REST API v2 client (no secrets ever leave the server)

export type SquareEnvironment = "sandbox" | "production";

export const SQUARE_API_VERSION = "2026-01-22";

export const STORE_ADDRESS =
  "6431 E. County Line Rd., Unit #110, Tampa, FL 33647";
export const STORE_GOOGLE_MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=6431+E+County+Line+Rd+Unit+110+Tampa+FL+33647";
export const STORE_PHONE = "(813) 575-8000";
export const STORE_PHONE_HREF = "tel:+18135758000";
export const STORE_EMAIL = "James@coffeelatitudes.com";
export const FREE_SHIPPING_THRESHOLD_CENTS = 5500; // $55.00
export const FLAT_SHIPPING_RATE_CENTS = 795; // $7.95 below $55

export function getSquareEnvironment(): SquareEnvironment {
  const raw = (process.env.SQUARE_ENVIRONMENT || "sandbox").toLowerCase();
  return raw === "production" ? "production" : "sandbox";
}

export function getSquareAccessToken(): string | null {
  const token = process.env.SQUARE_ACCESS_TOKEN?.trim();
  return token && token.length > 0 ? token : null;
}

export function getSquareLocationId(): string {
  return (
    process.env.SQUARE_LOCATION_ID?.trim() || "L_TAMPA_COUNTY_LINE_110"
  );
}

export function getSquareBaseUrl(): string {
  return getSquareEnvironment() === "production"
    ? "https://connect.squareup.com"
    : "https://connect.squareupsandbox.com";
}

/**
 * Returns true only when server-side Square credentials are configured.
 * Without credentials, the integration layer reads /fixtures/square-catalog.json
 * and simulates Square Orders / Checkout cleanly.
 */
export function isSquareConfigured(): boolean {
  return Boolean(
    getSquareAccessToken() && process.env.SQUARE_LOCATION_ID?.trim()
  );
}

export interface SquareFetchOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  tags?: string[];
  revalidate?: number | false;
}

export async function squareFetch<T>(
  path: string,
  options: SquareFetchOptions = {}
): Promise<T> {
  const token = getSquareAccessToken();
  if (!token) {
    throw new Error("SQUARE_ACCESS_TOKEN is not configured.");
  }

  const url = `${getSquareBaseUrl()}${path}`;
  const method = options.method || "GET";

  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
    "Square-Version": SQUARE_API_VERSION,
    "Content-Type": "application/json",
  };

  const fetchInit: RequestInit & {
    next?: { tags?: string[]; revalidate?: number | false };
  } = {
    method,
    headers,
    ...(options.body ? { body: JSON.stringify(options.body) } : {}),
  };

  if (method === "GET" && (options.tags || options.revalidate !== undefined)) {
    fetchInit.next = {
      ...(options.tags ? { tags: options.tags } : {}),
      ...(options.revalidate !== undefined
        ? { revalidate: options.revalidate }
        : {}),
    };
  } else {
    fetchInit.cache = "no-store";
  }

  const response = await fetch(url, fetchInit);
  const data = (await response.json().catch(() => ({}))) as T & {
    errors?: Array<{ detail?: string; code?: string }>;
  };

  if (!response.ok) {
    const detail =
      data.errors?.[0]?.detail ||
      data.errors?.[0]?.code ||
      `Square API error (${response.status})`;
    throw new Error(detail);
  }

  return data;
}
