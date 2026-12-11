import { expect, test } from "@playwright/test";
import {
  MENU_TIMES,
  footerMask,
  isMobileLayout,
  openPage,
  preparePage,
  toFileSlug,
  waitForScrollToSettle,
} from "../helpers";

for (const [label, time] of Object.entries(MENU_TIMES)) {
  test.describe(`at ${label}`, () => {
    test.beforeEach(async ({ page }) => {
      await openPage(page, "/menu", { time });
    });

    test("initial", async ({ page }) => {
      await expect(page).toHaveScreenshot(`menu-${label}.png`, {
        fullPage: true,
        mask: [footerMask(page)],
      });
    });

    test("every category tab", async ({ page }, testInfo) => {
      test.skip(isMobileLayout(testInfo), "tabs only exist from 576px");

      const tabs = page.getByRole("tab");
      const count = await tabs.count();
      expect(count).toBeGreaterThan(0);

      for (let index = 0; index < count; index++) {
        const tab = tabs.nth(index);
        const name = (await tab.textContent()) ?? `${index}`;
        await tab.click();
        await expect(tab).toHaveAttribute("data-state", "active");
        await page.mouse.move(0, 0);
        await waitForScrollToSettle(page);
        await expect(page).toHaveScreenshot(
          `menu-${label}-tab-${index}-${toFileSlug(name)}.png`,
          { fullPage: true, mask: [footerMask(page)] }
        );
      }
    });

    test("every accordion item open", async ({ page }, testInfo) => {
      test.skip(!isMobileLayout(testInfo), "accordion only exists below 576px");

      const triggers = page.locator(".AccordionTrigger");
      const count = await triggers.count();
      expect(count).toBeGreaterThan(0);

      for (let index = 0; index < count; index++) {
        await triggers.nth(index).click();
        await expect(triggers.nth(index)).toHaveAttribute("data-state", "open");
      }
      await page.mouse.move(0, 0);
      await preparePage(page);
      await expect(page).toHaveScreenshot(`menu-${label}-accordion-open.png`, {
        fullPage: true,
        mask: [footerMask(page)],
      });
    });
  });
}

test("mobile header menu open", async ({ page }, testInfo) => {
  test.skip(!isMobileLayout(testInfo), "hamburger only exists below 576px");

  await openPage(page, "/menu");
  await page.locator("header:visible").getByRole("button").click();
  await page.mouse.move(0, 0);
  await expect(page).toHaveScreenshot("menu-mobile-menu-open.png");
});
