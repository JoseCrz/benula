import { expect, test } from "@playwright/test";
import { footerMask, isMobileLayout, openPage, scrollTo } from "../helpers";

test.beforeEach(async ({ page }) => {
  await openPage(page, "/");
});

test("top", async ({ page }) => {
  await expect(page).toHaveScreenshot("home-top.png", {
    fullPage: true,
    mask: [footerMask(page)],
  });
});

test("header solid after scrolling", async ({ page }) => {
  await scrollTo(page, 400);
  await expect(page).toHaveScreenshot("home-scrolled.png");
});

test("mobile header menu open", async ({ page }, testInfo) => {
  test.skip(!isMobileLayout(testInfo), "hamburger only exists below 576px");

  await page.locator("header:visible").getByRole("button").click();
  await page.mouse.move(0, 0);
  await expect(page).toHaveScreenshot("home-mobile-menu-open.png");
});

test("transparent button hover", async ({ page }) => {
  const button = page
    .getByRole("link", { name: "conoce todos los postres" })
    .first();
  await button.hover();
  await expect(button).toHaveScreenshot("home-button-transparent-hover.png");
});

test("white button hover", async ({ page }) => {
  const button = page.getByRole("link", { name: "conócelos todos aquí" });
  await button.scrollIntoViewIfNeeded();
  await button.hover();
  await expect(button).toHaveScreenshot("home-button-white-hover.png");
});
