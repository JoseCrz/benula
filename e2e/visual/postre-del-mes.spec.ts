import { expect, test } from "@playwright/test";
import { footerMask, openPage, preparePage } from "../helpers";

test.beforeEach(async ({ page }) => {
  await openPage(page, "/postre-del-mes");
});

test("initial", async ({ page }) => {
  await expect(page).toHaveScreenshot("postre-del-mes.png", {
    fullPage: true,
    mask: [footerMask(page)],
  });
});

test("after loading more once", async ({ page }) => {
  await page.getByRole("button", { name: "cargar más..." }).click();
  await page.mouse.move(0, 0);
  await preparePage(page);
  await expect(page).toHaveScreenshot("postre-del-mes-load-more.png", {
    fullPage: true,
    mask: [footerMask(page)],
  });
});
