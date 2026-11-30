import { describe, it, expect } from "vitest";
import {
  buildGreatCirclePath,
  distanceToTampaMiles,
  getFeaturedOrigins,
  getOriginBySlug,
  getOriginForProduct,
  getVerifiedOrigins,
  parseSquareDescription,
} from "@/lib/origins";

describe("Square Description Parser & Geospatial Helpers", () => {
  it("parses structured Square 1.0 single-origin descriptions cleanly", () => {
    const raw =
      "Region: Jinotega · Farmer: Josefina & Mario Gonzalez · Variety: Yellow Catuai, Caturra Estrella · Altitude: 4,300 ft · Process: Washed · Fermentation Time: 17-hr fermentation · Tasting Notes: yellow peach, white grape juice, orange blossom.";
    const parsed = parseSquareDescription(raw);

    expect(parsed.region).toBe("Jinotega");
    expect(parsed.producer).toBe("Josefina & Mario Gonzalez");
    expect(parsed.variety).toEqual(["Yellow Catuai", "Caturra Estrella"]);
    expect(parsed.altitudeFt).toBe(4300);
    expect(parsed.process).toBe("Washed");
    expect(parsed.fermentation).toBe("17-hr fermentation");
    expect(parsed.tastingNotes).toEqual([
      "yellow peach",
      "white grape juice",
      "orange blossom",
    ]);
  });

  it("converts meter altitudes to feet when specified in meters", () => {
    const parsed = parseSquareDescription(
      "Region: Tarrazú | Elevation: 1800 m | Processing: Honey"
    );
    expect(parsed.region).toBe("Tarrazú");
    expect(parsed.altitudeFt).toBe(Math.round(1800 * 3.28084));
    expect(parsed.process).toBe("Honey");
  });

  it("computes realistic Haversine miles from origins to Tampa, FL", () => {
    const jinotegaMiles = distanceToTampaMiles(13.09, -86.0);
    expect(jinotegaMiles).toBeGreaterThan(950);
    expect(jinotegaMiles).toBeLessThan(1200);

    const ethiopiaMiles = distanceToTampaMiles(7.3, 36.1);
    expect(ethiopiaMiles).toBeGreaterThan(7000);
    expect(ethiopiaMiles).toBeLessThan(8500);
  });

  it("builds a valid SVG great-circle journey path", () => {
    const d = buildGreatCirclePath(13.09, -86.0);
    expect(d.startsWith("M ")).toBe(true);
    expect(d.includes(" L ")).toBe(true);
  });
});

describe("Origins Dataset & Square Catalog Linking", () => {
  it("exposes verified origins enriched with live Square stock and out-of-season flags", async () => {
    const origins = await getVerifiedOrigins();
    expect(origins.length).toBeGreaterThanOrEqual(8);
    expect(origins.every((o) => o.verified)).toBe(true);

    const featured = await getFeaturedOrigins();
    expect(featured.map((o) => o.slug)).toEqual([
      "nicaragua-josefina-mario",
      "ethiopia-wush-wush",
    ]);

    // Nicaragua Josefina & Mario is in season & linked to its Square bag
    const nic = await getOriginBySlug("nicaragua-josefina-mario");
    expect(nic).not.toBeNull();
    expect(nic!.isOutOfSeason).toBe(false);
    expect(nic!.primaryProduct?.id).toBe("ITEM_NICARAGUA_JOSEFINA_MARIO");
    expect(nic!.story).toContain("horseback");

    // Flores Bajawa is sold out in Square -> marked Out of Season
    const flores = await getOriginBySlug("indonesia-flores-bajawa");
    expect(flores).not.toBeNull();
    expect(flores!.isOutOfSeason).toBe(true);

    // Reverse lookup from Square product ID to Origin
    const linked = await getOriginForProduct("ITEM_NICARAGUA_JOSEFINA_MARIO");
    expect(linked?.slug).toBe("nicaragua-josefina-mario");
  });
});
