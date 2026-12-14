import { test, expect } from "@playwright/test";

test("taste preferences lead to a café suggestion or an orderable menu card", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Find your drink" }).click();
  const finder = page.locator("#drink-finder");
  await expect(finder).toBeInViewport();
  const pick = (name: string) => finder.getByRole("button", { name, exact: true }).click();
  await pick("Chocolate");
  await pick("Creamy");
  await expect(finder).toContainText("Café Mocha");
  await expect(finder.getByRole("link")).toHaveCount(0);
  await pick("Reset");
  await pick("Bold");
  await pick("Creamy");
  await expect(finder).toContainText("Latitude Signature Cortado");
  await finder.getByRole("link", { name: "Choose options" }).click();
  const card = page.getByTestId("product-card-latitude-signature-cortado");
  await expect(card).toBeInViewport();
  await card.getByRole("button", { name: /add to/i }).click();
  await expect(page.getByTestId("cart-drawer")).toContainText("Latitude Signature Cortado");
});
