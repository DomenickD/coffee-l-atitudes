import type { NormalizedProduct } from "@/lib/square/types";

const profiles = {
  Chocolate: /chocolate|cocoa|cacao|mocha/i,
  Nutty: /nut|almond|praline|macadamia|pecan/i,
  Fruity: /berry|berries|cherry|peach|grape|apple|honeycrisp|fig|plum|fruit/i,
  Citrus: /citrus|orange(?! blossom)|lemon|lime|bergamot/i,
  Floral: /floral|flower|jasmine|blossom|rose/i,
  Sweet: /sugar|caramel|molasses|honey(?!crisp)|panela|toffee|praline|vanilla/i,
  Spiced: /spice|clove|cardamom|cinnamon/i,
  Bold: /smok|cedar|tobacco|oak|full body|heavy crema/i,
};

export type Flavor = keyof typeof profiles;
export const flavors = Object.keys(profiles) as Flavor[];
export const roasts = ["Any", "Light", "Medium", "Dark", "Decaf"] as const;
export type Roast = typeof roasts[number];

export function coffeeOptions(products: NormalizedProduct[]) {
  return products.filter(p => p.category.slug === "bagged-coffee" && p.inStock && p.tastingNotes.length)
    .map(({ id, slug, name, roastLevel, tastingNotes, priceCents }) => ({
      id, slug, name, roastLevel, tastingNotes, priceCents,
    }));
}

export type Coffee = ReturnType<typeof coffeeOptions>[number];

export function matchCoffee(coffees: Coffee[], choices: Flavor[], roast: Roast) {
  return coffees.filter(c => roast === "Any" || c.roastLevel === roast)
    .map(coffee => ({
      coffee,
      matches: flavors.filter(f => choices.includes(f) &&
        coffee.tastingNotes.some(note => profiles[f].test(note))),
    }))
    .filter(result => result.matches.length > 0)
    .sort((a, b) => b.matches.length - a.matches.length ||
      a.coffee.slug.localeCompare(b.coffee.slug));
}
