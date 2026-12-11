import type { Page, TestInfo } from "@playwright/test";

// Mexico City has had no DST since 2022, so -06:00 holds year-round.
export const DEFAULT_TIME = "2026-12-09T10:00:00-06:00";

// Limited categories in the frozen dataset: desayuno 9–15h, comida 15–21h.
// They never overlap, so these three hours cover every available/greyed combination.
export const MENU_TIMES = {
  "10h": "2026-12-09T10:00:00-06:00", // desayuno available, comida greyed
  "16h": "2026-12-09T16:00:00-06:00", // comida available, desayuno greyed
  "23h": "2026-12-09T23:00:00-06:00", // both greyed
} as const;

// Picked from the frozen dataset (`development`).
export const SLUGS = {
  menuItem: "aeropress", // 2 gallery images
  menuItemWithoutImages: "hojaldre-de-cajeta", // hasDetailPage with an empty gallery
  dessert: "arroz-con-leche-marzo", // h1, h2, images with captions
  dessertRichBlog: "benula-postreria-x-ulises-ramirez", // h2, h4, blockquote, captions, local links
  dessertWithoutBlog: "cuarto-aniversario-de-benula-postreria", // latest dessert, blogPost is null
} as const;

const MIN_SM_BREAKPOINT = 576;

type OpenPageOptions = {
  time?: string;
};

export async function openPage(
  page: Page,
  path: string,
  { time = DEFAULT_TIME }: OpenPageOptions = {}
) {
  await freezeClock(page, time);
  const response = await page.goto(path);
  await preparePage(page);
  return response;
}

export async function freezeClock(page: Page, isoDateTime: string) {
  await page.clock.setFixedTime(new Date(isoDateTime));
}

export async function preparePage(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  // Off-screen carousel slides are clipped horizontally, so scrolling alone never
  // triggers their lazy loading; eager loading has no visual effect once loaded.
  await page.evaluate(() => {
    document
      .querySelectorAll<HTMLImageElement>('img[loading="lazy"]')
      .forEach((img) => (img.loading = "eager"));
  });
  await scrollThroughPage(page);
  // next/image keeps the blur placeholder as an inline background-image until onLoad.
  await page.waitForFunction(() =>
    Array.from(document.images)
      .filter((img) => img.getClientRects().length > 0)
      .every(
        (img) =>
          img.complete && img.naturalWidth > 0 && !img.style.backgroundImage
      )
  );
  await page.evaluate(() => window.scrollTo(0, 0));
  await waitForScrollToSettle(page);
}

export async function scrollTo(page: Page, y: number) {
  await page.evaluate((top) => window.scrollTo(0, top), y);
  await waitForScrollToSettle(page);
}

// Waits until neither the window nor any scroll container has moved for several frames
// (covers smooth `scrollIntoView` in the menu tab strip).
export async function waitForScrollToSettle(page: Page) {
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        const STABLE_FRAMES = 5;
        let stableFrames = 0;
        let previous = "";

        function readPositions() {
          const containers = Array.from(document.querySelectorAll("*"))
            .filter((el) => el.scrollLeft !== 0 || el.scrollTop !== 0)
            .map((el) => `${el.scrollLeft},${el.scrollTop}`);
          return [window.scrollX, window.scrollY, ...containers].join("|");
        }

        function check() {
          const current = readPositions();
          stableFrames = current === previous ? stableFrames + 1 : 0;
          previous = current;
          if (stableFrames >= STABLE_FRAMES) resolve();
          else requestAnimationFrame(check);
        }

        requestAnimationFrame(check);
      })
  );
}

export function footerMask(page: Page) {
  return page.getByText("Todos los derechos reservados");
}

export function isMobileLayout(testInfo: TestInfo) {
  const viewport = testInfo.project.use.viewport;
  return !!viewport && viewport.width < MIN_SM_BREAKPOINT;
}

export function toFileSlug(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");
}

async function scrollThroughPage(page: Page) {
  await page.evaluate(async () => {
    const step = window.innerHeight / 2;
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    window.scrollTo(0, document.documentElement.scrollHeight);
  });
}
