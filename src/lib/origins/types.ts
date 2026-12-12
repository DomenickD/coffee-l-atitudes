import { NormalizedProduct } from "@/lib/square/types";

export type OriginContinent = "africa" | "americas" | "asia-arabia";

export interface Origin {
  id?: string;
  slug: string;
  squareItemIds: string[];
  country: string;
  region: string;
  lat: number;
  lng: number;
  continent: OriginContinent;
  producer?: string;
  variety?: string[];
  altitudeFt?: number;
  process?: string;
  fermentation?: string;
  tastingNotes?: string[];
  certifications?: string[];
  storyHeadline?: string;
  story?: string;
  storyPendingNote?: string;
  heroImage?: string;
  featured: boolean;
  verified: boolean;
}

export interface ParsedSquareOriginFields {
  region?: string;
  producer?: string;
  variety?: string[];
  altitudeFt?: number;
  process?: string;
  fermentation?: string;
  tastingNotes?: string[];
  certifications?: string[];
}

export interface OriginFarmDetails {
  altitude?: string;
  process?: string;
  varietal?: string[];
}

export interface EnrichedOrigin extends Origin {
  id: string;
  regionName: string;
  coordinates: { lat: number; lng: number };
  farmDetails: OriginFarmDetails;
  matchingProductIds: string[];
  distanceToTampaMiles: number;
  products: NormalizedProduct[];
  primaryProduct: NormalizedProduct | null;
  hasInStockProduct: boolean;
  isOutOfSeason: boolean;
}
