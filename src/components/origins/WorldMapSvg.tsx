import React from "react";
import {
  buildGreatCirclePath,
  projectLatLng,
  TAMPA_ROASTERY_COORDS,
} from "@/lib/origins/parser";
import { EnrichedOrigin } from "@/lib/origins/types";
import { WORLD_LAND_PATHS } from "@/lib/origins/world-map-paths";

interface WorldMapSvgProps {
  origins: EnrichedOrigin[];
  selectedSlug?: string | null;
  showStaticPins?: boolean;
  showLabels?: boolean;
  className?: string;
}

/**
 * Pure server-renderable SVG world map styled in the Coffee Latitudes 2.0 palette:
 * dark roast ocean, warm cream land, terracotta 23.5° N – 23.5° S Coffee Belt band,
 * Tampa roastery marker, and great-circle journey arc for the selected origin.
 */
export function WorldMapSvg({
  origins,
  selectedSlug = null,
  showStaticPins = false,
  showLabels = true,
  className = "h-auto w-full",
}: WorldMapSvgProps) {
  const tropicNorthY = projectLatLng(23.5, 0).y;
  const equatorY = projectLatLng(0, 0).y;
  const tropicSouthY = projectLatLng(-23.5, 0).y;
  const beltHeight = tropicSouthY - tropicNorthY;

  const tampaPt = projectLatLng(
    TAMPA_ROASTERY_COORDS.lat,
    TAMPA_ROASTERY_COORDS.lng
  );
  const selectedOrigin = selectedSlug
    ? origins.find((o) => o.slug === selectedSlug) || null
    : null;
  const journeyArcPath = selectedOrigin
    ? buildGreatCirclePath(selectedOrigin.lat, selectedOrigin.lng)
    : null;

  return (
    <svg
      viewBox="0 0 1000 500"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="World Coffee Belt map showing Coffee Latitudes origins between 23.5 degrees North and 23.5 degrees South connected to Tampa, Florida"
      className={className}
    >
      <defs>
        <linearGradient id="coffeeBeltBand" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#C35B3D" stopOpacity="0.24" />
          <stop offset="50%" stopColor="#C35B3D" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#C35B3D" stopOpacity="0.24" />
        </linearGradient>
        <radialGradient id="oceanVignette" cx="50%" cy="50%" r="70%">
          <stop offset="0%" stopColor="#1B1410" />
          <stop offset="100%" stopColor="#120D0A" />
        </radialGradient>
      </defs>

      {/* Deep roast ocean background */}
      <rect width="1000" height="500" fill="url(#oceanVignette)" />

      {/* Subtle latitude/longitude graticule */}
      <g stroke="#E8DAC4" strokeOpacity="0.08" strokeWidth="0.75">
        {[-60, -30, 30, 60].map((lat) => {
          const y = projectLatLng(lat, 0).y;
          return <line key={`lat-${lat}`} x1="0" y1={y} x2="1000" y2={y} />;
        })}
        {[-120, -60, 0, 60, 120].map((lng) => {
          const x = projectLatLng(0, lng).x;
          return <line key={`lng-${lng}`} x1={x} y1="0" x2={x} y2="500" />;
        })}
      </g>

      {/* Shaded Tropics / Coffee Belt Band (23.5° N – 23.5° S) */}
      <rect
        x="0"
        y={tropicNorthY}
        width="1000"
        height={beltHeight}
        fill="url(#coffeeBeltBand)"
      />
      <line
        x1="0"
        y1={tropicNorthY}
        x2="1000"
        y2={tropicNorthY}
        stroke="#D97A5D"
        strokeOpacity="0.55"
        strokeWidth="1"
        strokeDasharray="6 5"
      />
      <line
        x1="0"
        y1={equatorY}
        x2="1000"
        y2={equatorY}
        stroke="#D5BC96"
        strokeOpacity="0.3"
        strokeWidth="0.9"
        strokeDasharray="3 6"
      />
      <line
        x1="0"
        y1={tropicSouthY}
        x2="1000"
        y2={tropicSouthY}
        stroke="#D97A5D"
        strokeOpacity="0.55"
        strokeWidth="1"
        strokeDasharray="6 5"
      />

      {showLabels && (
        <g
          fill="#D5BC96"
          fillOpacity="0.75"
          fontSize="9"
          fontFamily="monospace"
          letterSpacing="1.6"
        >
          <text x="14" y={tropicNorthY - 5}>
            23.5° N • TROPIC OF CANCER
          </text>
          <text x="14" y={equatorY - 4} fillOpacity="0.45">
            0° EQUATOR
          </text>
          <text x="14" y={tropicSouthY + 13}>
            23.5° S • TROPIC OF CAPRICORN
          </text>
        </g>
      )}

      {/* Cream Landmasses */}
      <g fill="#E5D5BC" fillOpacity="0.88" stroke="#2A1F19" strokeWidth="1">
        {WORLD_LAND_PATHS.map((land) => (
          <path key={land.id} d={land.d} />
        ))}
      </g>

      {/* Selected Origin -> Tampa Roastery Great-Circle Journey Line */}
      {journeyArcPath && (
        <g data-testid="journey-arc">
          <path
            d={journeyArcPath}
            fill="none"
            stroke="#C35B3D"
            strokeWidth="4.5"
            strokeOpacity="0.3"
            strokeLinecap="round"
          />
          <path
            d={journeyArcPath}
            fill="none"
            stroke="#FBF8F3"
            strokeWidth="2.2"
            strokeDasharray="6 4"
            strokeLinecap="round"
            className="origin-journey-line"
          />
        </g>
      )}

      {/* Static Origin Pins (for Homepage preview / MiniMap) */}
      {showStaticPins &&
        origins.map((origin) => {
          const pt = projectLatLng(origin.lat, origin.lng);
          const isSelected = origin.slug === selectedSlug;
          return (
            <g key={origin.slug}>
              {isSelected && (
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="11"
                  fill="#C35B3D"
                  fillOpacity="0.35"
                />
              )}
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isSelected ? "5.5" : origin.featured ? "4.8" : "3.8"}
                fill={
                  origin.isOutOfSeason
                    ? "#A87C41"
                    : isSelected || origin.featured
                      ? "#C35B3D"
                      : "#FBF8F3"
                }
                stroke="#120D0A"
                strokeWidth="1.5"
              />
            </g>
          );
        })}

      {/* Tampa Roastery Pin (outside the coffee belt at 28.17° N, -82.39° W) */}
      <g data-testid="tampa-roastery-pin">
        <circle
          cx={tampaPt.x}
          cy={tampaPt.y}
          r="9"
          fill="#2F664E"
          fillOpacity="0.45"
        />
        <circle
          cx={tampaPt.x}
          cy={tampaPt.y}
          r="4.8"
          fill="#4A8569"
          stroke="#FBF8F3"
          strokeWidth="1.8"
        />
        {showLabels && (
          <g>
            <rect
              x={tampaPt.x + 8}
              y={tampaPt.y - 11}
              width="102"
              height="18"
              rx="9"
              fill="#0F241B"
              fillOpacity="0.92"
              stroke="#4A8569"
              strokeWidth="0.9"
            />
            <text
              x={tampaPt.x + 16}
              y={tampaPt.y + 1}
              fill="#FBF8F3"
              fontSize="8.5"
              fontFamily="monospace"
              fontWeight="600"
              letterSpacing="0.8"
            >
              TAMPA ROASTERY
            </text>
          </g>
        )}
      </g>
    </svg>
  );
}
