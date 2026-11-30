import React from "react";
import { Compass } from "lucide-react";
import { EnrichedOrigin } from "@/lib/origins/types";
import { WorldMapSvg } from "./WorldMapSvg";

interface MiniOriginMapProps {
  origin: EnrichedOrigin;
}

/**
 * Compact static mini-map for /origins/[slug] and /shop/[slug] "Where it's from".
 * Highlights the origin pin and great-circle journey arc to Tampa, FL with distance in miles.
 */
export function MiniOriginMap({ origin }: MiniOriginMapProps) {
  return (
    <div
      data-testid="mini-origin-map"
      className="overflow-hidden rounded-2xl border border-crema-200 bg-espresso-950 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-2.5 text-xs text-crema-200">
        <span className="inline-flex items-center gap-1.5 font-mono uppercase tracking-[0.18em] text-crema-300">
          <Compass className="h-3.5 w-3.5 text-terracotta-400" />
          {origin.region}, {origin.country}
        </span>
        <span
          data-testid="distance-to-tampa"
          className="font-mono text-[11px] font-semibold text-white"
        >
          From {origin.region} to Tampa:{" "}
          {origin.distanceToTampaMiles.toLocaleString()} miles
        </span>
      </div>
      <WorldMapSvg
        origins={[origin]}
        selectedSlug={origin.slug}
        showStaticPins={true}
        showLabels={true}
      />
    </div>
  );
}
