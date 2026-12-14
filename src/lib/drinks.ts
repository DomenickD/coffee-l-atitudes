import type { NormalizedProduct } from "@/lib/square/types";

export const tastes = ["Chocolate", "Nutty", "Creamy", "Bold", "Sweet", "Spiced", "Bright", "Floral"] as const;
export type Taste = (typeof tastes)[number];

interface Profile {
  name: string;
  slugs: string[];
  notes: Taste[];
  reason: string;
  catalogOnly?: boolean;
}

// Counter suggestions come from the café's published beverage menu.
// https://www.coffeelatitudes.com/uploads/b/dd23eea0-f8c4-11ed-9262-fb268d373e01/81be7930-b33f-11ef-a7e9-1f75202ee1b2.pdf
// Keep seasonal catalog profiles separate so they disappear when delisted.
const profiles: Profile[] = [
  {
    name: "Café Mocha",
    slugs: ["cafe-mocha", "cafe-mocha-hot-or-iced", "mocha"],
    notes: ["Chocolate", "Creamy", "Sweet"],
    reason: "Chocolate melts into a milky coffee base, with a swirl of whipped cream on top.",
  },
  {
    name: "Cold Brew",
    slugs: ["cold-brew"],
    notes: ["Nutty", "Chocolate", "Bold"],
    reason: "A long cold steep brings out a deep cocoa flavor and a roasted nut finish.",
  },
  {
    name: "Chai Latte",
    slugs: ["chai-latte", "chai-latte-hot-or-iced"],
    notes: ["Spiced", "Sweet", "Creamy"],
    reason: "Milk softens the warm spices in this sweet tea latte. Try it over ice on a hot Tampa afternoon.",
  },
  {
    name: "Cortado",
    slugs: ["latitude-signature-cortado", "cortado", "cortado-or-macchiato"],
    notes: ["Bold", "Creamy"],
    reason: "Just enough milk rounds out the espresso while keeping its rich flavor up front.",
  },
  {
    name: "Loose Tea",
    slugs: ["artisan-loose-leaf-tea", "loose-tea", "loose-tea-hot-cold"],
    notes: ["Bright", "Floral"],
    reason: "Ask for hibiscus for a tangy, fragrant cup that works beautifully over ice.",
  },
  {
    name: "Americano",
    slugs: ["freshly-pulled-americano", "americano"],
    notes: ["Bold"],
    reason: "Water opens up the espresso so you can savor the roast in a longer cup.",
  },
  {
    name: "Kona Pour-Over",
    slugs: ["kona-single-origin-pour-over"],
    notes: ["Nutty", "Sweet"],
    reason: "Hand brewing lets the delicate sweetness and toasted macadamia notes come through.",
    catalogOnly: true,
  },
  {
    name: "Cloud-Forest Cold Brew",
    slugs: ["cloud-forest-cold-brew"],
    notes: ["Bright", "Bold"],
    reason: "A citrus aroma lifts the rich, syrupy body of this slow-steeped coffee.",
    catalogOnly: true,
  },
  {
    name: "Tampa Cuban Coffee",
    slugs: ["tampa-cuban-coffee"],
    notes: ["Bold", "Sweet"],
    reason: "Cane sugar whipped into golden foam balances the punch of dark espresso.",
    catalogOnly: true,
  },
  {
    name: "Cardamom Panela Latte",
    slugs: ["cardamom-panela-latte"],
    notes: ["Spiced", "Creamy", "Sweet"],
    reason: "Green cardamom perfumes each sip, with a soft caramel sweetness from panela.",
    catalogOnly: true,
  },
  {
    name: "Iced Brown Sugar Shaken Espresso",
    slugs: ["iced-brown-sugar-shaken-espresso"],
    notes: ["Bold", "Spiced", "Sweet"],
    reason: "Double espresso gives the cinnamon and brown sugar a strong coffee backbone.",
    catalogOnly: true,
  },
];

export function menuDrinks(products: Pick<NormalizedProduct, "slug" | "name" | "inStock">[]) {
  return profiles.flatMap(({ slugs, catalogOnly, ...profile }) => {
    const matches = products.filter(p => slugs.includes(p.slug));
    const available = matches.find(p => p.inStock);
    if (!available && (catalogOnly || matches.length)) return [];
    return [{
      ...profile,
      name: available?.name ?? profile.name,
      slug: available?.slug,
    }];
  });
}

export type Drink = ReturnType<typeof menuDrinks>[number];

export function recommend(drinks: Drink[], choices: Taste[]) {
  return drinks.map(drink => ({
    drink,
    matches: choices.filter(choice => drink.notes.includes(choice)),
  })).filter(result => result.matches.length)
    .sort((a, b) => b.matches.length - a.matches.length ||
      Number(!!b.drink.slug) - Number(!!a.drink.slug) ||
      a.drink.notes.length - b.drink.notes.length);
}
