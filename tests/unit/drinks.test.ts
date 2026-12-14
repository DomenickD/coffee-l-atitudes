import { expect, it } from "vitest";
import { menuDrinks, recommend } from "../../src/lib/drinks";

const cortado = { slug: "latitude-signature-cortado", name: "Signature Cortado", inStock: true };
const drinks = menuDrinks([cortado]);

it("prefers a full match even if a partial match is orderable", () => {
  const [first] = recommend(drinks, ["Creamy", "Chocolate"]);
  expect(first.drink.name).toBe("Café Mocha");
  expect(first.drink.slug).toBeUndefined();
});

it("prefers pickup on tied matches and identifies partial matches", () => {
  const [first] = recommend(drinks, ["Bold", "Floral"]);
  expect(first.matches).toEqual(["Bold"]);
  expect(first.drink.slug).toBe(cortado.slug);
  expect(recommend(drinks, [])).toEqual([]);
});

it("omits sold out drinks, unrelated products and absent seasonal specials", () => {
  const menu = menuDrinks([{ ...cortado, inStock: false }, { ...cortado, slug: "espresso-fudge-brownie" }]);
  expect(menu.some(d => d.name.includes("Cortado") || d.name.includes("Cardamom") || d.slug)).toBe(false);
});
