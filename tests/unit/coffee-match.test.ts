import { expect, it } from "vitest";
import { coffeeOptions, matchCoffee, type Coffee } from "../../src/lib/coffee-match";
import { normalizeSquareCatalog } from "../../src/lib/square/catalog";
import type { RawSquareCatalogFixture } from "../../src/lib/square/types";
import fixture from "../../fixtures/square-catalog.json";

const bag: Coffee = {
  slug: "a", name: "A", id: "a", roastLevel: "Dark",
  priceCents: 2000, tastingNotes: ["Dark Cocoa", "Cedar"],
};
const decaf: Coffee = {
  ...bag, slug: "b", roastLevel: "Decaf", tastingNotes: ["Milk Chocolate", "Almond"],
};

it("ranks distinct flavors and keeps partial results behind exact matches", () => {
  const ranked = matchCoffee([bag, decaf], ["Chocolate", "Nutty"], "Any");
  expect(ranked.map(r => r.matches)).toEqual([["Chocolate", "Nutty"], ["Chocolate"]]);
  expect(matchCoffee([bag, decaf], [], "Any")).toEqual([]);
});

it("never relaxes roast or recommends an unrelated flavor", () => {
  expect(matchCoffee([bag, decaf], ["Bold"], "Decaf")).toEqual([]);
  expect(matchCoffee([bag, decaf], ["Chocolate"], "Decaf")[0].coffee).toBe(decaf);
  expect(matchCoffee([bag, decaf], ["Floral"], "Any")).toEqual([]);
});

it("limits suggestions to available bags with tasting notes from Square", () => {
  const products = normalizeSquareCatalog((fixture as RawSquareCatalogFixture).objects, new Map());
  const coffee = products.find(p => p.slug === "el-jefe-espresso")!;
  const mug = products.find(p => p.category.slug === "merch")!;
  const options = coffeeOptions([coffee, { ...coffee, inStock: false }, { ...coffee, tastingNotes: [] }, mug]);
  expect(options.map(o => o.slug)).toEqual(["el-jefe-espresso"]);
});
