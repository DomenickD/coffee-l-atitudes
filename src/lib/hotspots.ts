export type ClockPosition = "10oclock" | "1oclock" | "4oclock" | "6oclock" | "8oclock";

export interface HeroHotspot {
  id: string;
  index: number;
  clockPosition: ClockPosition;
  imageSrc: string;
  imageAlt: string;
  label: string;
  shortLabel: string;
  tagline: string;
  href: string;
  startSec: number;
  endSec: number;
  /** Desktop horizontal position percentage (0-100) */
  xPct: number;
  /** Desktop vertical position percentage (0-100) */
  yPct: number;
  /** Mobile horizontal position percentage (0-100) */
  mobileXPct: number;
  /** Mobile vertical position percentage (0-100) */
  mobileYPct: number;
}

export const HERO_LOOP_DURATION_SEC = 10;

/**
 * Clockwise pointing sequence matching the 5 owner photos in /public/images/:
 * 10 o'clock (top-left) -> 1 o'clock (top-right) -> 4 o'clock (lower-right)
 * -> 6 o'clock (bottom-center) -> 8 o'clock (lower-left)
 */
export const DEFAULT_HOTSPOTS: HeroHotspot[] = [
  {
    id: "order-pickup",
    index: 1,
    clockPosition: "10oclock",
    imageSrc: "/images/10oclock.png",
    imageAlt: "Founder James Frank pointing upper-left to Order Local Pick-Up",
    label: "Order Local Pick-Up",
    shortLabel: "Order Pick-Up",
    tagline: "Skip the line — espresso & bites ready at our Tampa bar",
    href: "/menu#pickup",
    startSec: 0.0,
    endSec: 2.0,
    xPct: 18,
    yPct: 24,
    mobileXPct: 26,
    mobileYPct: 22,
  },
  {
    id: "cafe-menu",
    index: 2,
    clockPosition: "1oclock",
    imageSrc: "/images/1oclock.png",
    imageAlt: "Founder James Frank pointing upper-right to the Tampa Café Menu",
    label: "Café Menu",
    shortLabel: "Café Menu",
    tagline: "Cuban coffee, seasonal lattes, NY bagels & bakery treats",
    href: "/menu",
    startSec: 2.0,
    endSec: 4.0,
    xPct: 82,
    yPct: 24,
    mobileXPct: 74,
    mobileYPct: 22,
  },
  {
    id: "merch",
    index: 3,
    clockPosition: "4oclock",
    imageSrc: "/images/4oclock.png",
    imageAlt: "Founder James Frank pointing lower-right to Merch & Brewing Gear",
    label: "Merch & Gear",
    shortLabel: "Merch & Gear",
    tagline: "Chemex, Hario kettles, 15oz CL mugs & roastery apparel",
    href: "/shop?category=merch",
    startSec: 4.0,
    endSec: 6.0,
    xPct: 83,
    yPct: 72,
    mobileXPct: 74,
    mobileYPct: 72,
  },
  {
    id: "learn-about-us",
    index: 4,
    clockPosition: "6oclock",
    imageSrc: "/images/6oclock.png",
    imageAlt: "Founder James Frank pointing down to Learn About Us",
    label: "Learn About Us",
    shortLabel: "About Us",
    tagline: "30+ years of Tampa craftsmanship & Bean Belt traceability",
    href: "/about",
    startSec: 6.0,
    endSec: 8.0,
    xPct: 50,
    yPct: 90,
    mobileXPct: 50,
    mobileYPct: 88,
  },
  {
    id: "bagged-coffee",
    index: 5,
    clockPosition: "8oclock",
    imageSrc: "/images/8%20oclock.png",
    imageAlt: "Founder James Frank pointing lower-left to Bagged Coffee",
    label: "Bagged Coffee",
    shortLabel: "Bagged Coffee",
    tagline: "Small-batch single origins, blends, decaf & subscriptions",
    href: "/shop?category=bagged-coffee",
    startSec: 8.0,
    endSec: 10.0,
    xPct: 17,
    yPct: 72,
    mobileXPct: 26,
    mobileYPct: 72,
  },
];

export function getActiveHotspotId(
  currentTimeSec: number,
  hotspots: HeroHotspot[] = DEFAULT_HOTSPOTS
): string {
  const normalized =
    ((currentTimeSec % HERO_LOOP_DURATION_SEC) + HERO_LOOP_DURATION_SEC) %
    HERO_LOOP_DURATION_SEC;

  const match = hotspots.find(
    (spot) => normalized >= spot.startSec && normalized < spot.endSec
  );
  return match?.id ?? hotspots[0]?.id ?? "order-pickup";
}
