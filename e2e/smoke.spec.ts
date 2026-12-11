import { expect, test } from "@playwright/test";
import { SLUGS } from "./helpers";

const PAGES = [
  { path: "/", title: "Benúla" },
  { path: "/menu", title: "Menú | Benúla" },
  { path: `/menu/${SLUGS.menuItem}`, title: "aeropress | Benúla" },
  { path: "/postre-del-mes", title: "Postre del mes | Benúla" },
  {
    path: `/postre-del-mes/${SLUGS.dessert}`,
    title: "benúla postería x vainilla repostería | Benúla",
  },
];

for (const { path, title } of PAGES) {
  test(`${path} returns 200 with its title`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(title);
  });
}

test("unknown route renders the custom 404", async ({ page }) => {
  const response = await page.goto("/no-existe");
  expect(response?.status()).toBe(404);
  await expect(page).toHaveTitle("No encontrado | benúla");
});

type NavigationCase = {
  region: "header" | "footer";
  name: string;
  expectedPath: string;
};

const NAVIGATION: NavigationCase[] = [
  { region: "header", name: "Benúla Logo", expectedPath: "/" },
  { region: "header", name: "postre del mes", expectedPath: "/postre-del-mes" },
  { region: "header", name: "conoce nuestro menú", expectedPath: "/menu" },
  { region: "footer", name: "Benúla Logo", expectedPath: "/" },
  { region: "footer", name: "home", expectedPath: "/" },
  { region: "footer", name: "carta de alimentos", expectedPath: "/menu" },
  { region: "footer", name: "postre del mes", expectedPath: "/postre-del-mes" },
];

for (const { region, name, expectedPath } of NAVIGATION) {
  test(`${region} link "${name}" goes to ${expectedPath}`, async ({ page }) => {
    await page.goto("/no-existe");
    await page
      .locator(`${region}:visible`)
      .getByRole("link", { name, exact: true })
      .click();
    await expect(page).toHaveURL(expectedPath);
  });
}

test("studio loads without page errors", async ({ page }) => {
  const errors: Error[] = [];
  page.on("pageerror", (error) => errors.push(error));

  const response = await page.goto("/studio");
  expect(response?.status()).toBe(200);
  // The test browser is not logged in to Sanity; reaching the login screen proves the
  // Studio booted. Requires http://localhost:3100 as a CORS origin of the Sanity project.
  await expect(page.getByText("Choose login provider")).toBeVisible({
    timeout: 30_000,
  });
  await page.waitForLoadState("networkidle");
  expect(errors).toEqual([]);
});

test("revalidate API rejects unsigned requests", async ({ request }) => {
  const getResponse = await request.get("/api/revalidate");
  expect(getResponse.status()).toBe(401);

  const postResponse = await request.post("/api/revalidate", {
    data: { _id: "fake", _type: "dessert" },
  });
  expect(postResponse.status()).toBe(401);
});
