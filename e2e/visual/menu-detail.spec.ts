import { expect, test } from "@playwright/test";
import { SLUGS, footerMask, openPage } from "../helpers";

test("menu item with gallery", async ({ page }) => {
  await openPage(page, `/menu/${SLUGS.menuItem}`);
  await expect(page).toHaveScreenshot("menu-detail.png", {
    fullPage: true,
    mask: [footerMask(page)],
  });
});

test("menu item with empty gallery", async ({ page }) => {
  await openPage(page, `/menu/${SLUGS.menuItemWithoutImages}`);
  await expect(page).toHaveScreenshot("menu-detail-no-images.png", {
    fullPage: true,
    mask: [footerMask(page)],
  });
});
