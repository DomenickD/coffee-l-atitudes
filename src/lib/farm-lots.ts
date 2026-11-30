import { prisma } from "@/lib/prisma";
import { FarmLotSummary } from "@/components/traceability/LotTrackerCard";

const FALLBACK_FARM_LOTS: FarmLotSummary[] = [
  {
    id: "fallback-lot-ni",
    lotCode: "CL-NI-1309",
    name: "Finca La Neblina & Naturally Neighbors Lot",
    originRegion: "Jinotega Cloud Forest",
    country: "Nicaragua",
    latitude: "13.0910° N",
    longitude: "86.0023° W",
    elevation: "1,420m – 1,680m",
    producer: "Jinotega Family Cooperatives",
    varietal: "Red Catuai & Maragogype",
    processMethod: "Black Honey & Raised-Bed Natural",
    harvestSeason: "December – March",
    cupScore: 89.75,
    tastingNotes: [
      "Roasted Hazelnut",
      "Black Cherry",
      "Panela",
      "Velvet Espresso Finish",
    ],
    story:
      "Shade-grown alongside native cedar and banana trees in Jinotega's cloud forest. Direct farm-gate premiums fund clean-water filtration and year-round agronomy training.",
    farmGatePremiumPct: 52,
    imageUrl: "/images/origin-nicaragua.svg",
  },
  {
    id: "fallback-lot-hi",
    lotCode: "CL-HI-1950",
    name: "Holualoa Volcanic Slope Reserve",
    originRegion: "North Kona, Big Island",
    country: "Hawaii, USA",
    latitude: "19.6224° N",
    longitude: "155.9486° W",
    elevation: "620m – 780m",
    producer: "Ka'u & Holualoa Family Estates",
    varietal: "Kona Typica",
    processMethod: "Washed & Sun-Dried on Hoshidana Decks",
    harvestSeason: "October – January",
    cupScore: 89.25,
    tastingNotes: [
      "Macadamia Praline",
      "Brown Butter",
      "Meyer Lemon",
      "Cacao Nib",
    ],
    story:
      "Grown in mineral-rich volcanic loam along the mist-cooled western flanks of Hualalai. Hand-picked in selective passes and dried under retractable timber roofs.",
    farmGatePremiumPct: 48,
    imageUrl: "/images/origin-kona.svg",
  },
  {
    id: "fallback-lot-pg",
    lotCode: "CL-PG-0584",
    name: "Wahgi Valley Cloud-Forest Micro-Lot",
    originRegion: "Western Highlands",
    country: "Papua New Guinea",
    latitude: "5.8421° S",
    longitude: "144.2314° E",
    elevation: "1,650m – 1,850m",
    producer: "Sigri & Kunjin Smallholder Collective",
    varietal: "Arusha, Bourbon & Typica",
    processMethod: "Triple-Washed Mountain Spring Fermentation",
    harvestSeason: "May – August",
    cupScore: 88.5,
    tastingNotes: [
      "Blood Orange",
      "Wildflower Honey",
      "Cardamom Spice",
      "Silky Cocoa",
    ],
    story:
      "Cultivated by smallholder families tucked beneath highland rainforest canopy. Fermented in crisp mountain spring water and dried slowly on raised bamboo tables.",
    farmGatePremiumPct: 42,
    imageUrl: "/images/origin-png.svg",
  },
];

export async function getFarmLots(): Promise<FarmLotSummary[]> {
  try {
    const lots = await prisma.farmLot.findMany({
      orderBy: { cupScore: "desc" },
    });
    if (lots.length > 0) return lots;
  } catch {
    // Database optional for non-product editorial content during local/fixture previews
  }
  return FALLBACK_FARM_LOTS;
}
