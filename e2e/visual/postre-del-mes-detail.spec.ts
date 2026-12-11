import { expect, test } from "@playwright/test";
import { SLUGS, footerMask, openPage } from "../helpers";

const CASES = [
  { slug: SLUGS.dessert, screenshot: "postre-detail.png" },
  { slug: SLUGS.dessertRichBlog, screenshot: "postre-detail-rich-blog.png" },
  { slug: SLUGS.dessertWithoutBlog, screenshot: "postre-detail-no-blog.png" },
];

for (const { slug, screenshot } of CASES) {
  test(slug, async ({ page }) => {
    await openPage(page, `/postre-del-mes/${slug}`);
    await expect(page).toHaveScreenshot(screenshot, {
      fullPage: true,
      mask: [footerMask(page)],
    });
  });
}
