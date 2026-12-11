import { expect, test } from "@playwright/test";
import { footerMask, openPage } from "../helpers";

test.beforeEach(async ({ page }) => {
  await openPage(page, "/no-existe");
});

test("404 page", async ({ page }) => {
  await expect(page).toHaveScreenshot("not-found.png", {
    fullPage: true,
    mask: [footerMask(page)],
  });
});

test("primary button hover", async ({ page }) => {
  const button = page.getByRole("link", { name: "conocer nuestro menú" });
  await button.hover();
  await expect(button).toHaveScreenshot("not-found-button-primary-hover.png");
});

test("black button hover", async ({ page }) => {
  const button = page.getByRole("link", { name: "ir al inicio" });
  await button.hover();
  await expect(button).toHaveScreenshot("not-found-button-black-hover.png");
});
