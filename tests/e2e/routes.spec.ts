import { expect, test } from "@playwright/test";

// Link-preview scrapers get fully blocking metadata and real HTTP status codes
// (Next streams for browsers, so a 404 there is a 200 with noindex + not-found UI).
const scraper = { "user-agent": "facebookexternalhit/1.1" };

test("premium slug renders with og:title and is not indexed", async ({ request }) => {
  const res = await request.get("/aiman-aisyah", { headers: scraper });
  expect(res.status()).toBe(200);
  const html = await res.text();
  expect(html).toContain('<meta property="og:title" content="Walimatul Urus Aiman &amp; Aisyah"/>');
  expect(html).toContain('<meta name="robots" content="noindex, nofollow"/>');
});

test("basic code page shows branding after opening", async ({ page }) => {
  await page.goto("/k/demo0001");
  await page.getByRole("button", { name: "Buka Kad" }).click();
  await expect(page.getByText("Dibuat dengan walimatul.my")).toBeVisible();
});

test("unknown code is 404", async ({ page }) => {
  const res = await page.request.get("/k/nope1234", { headers: scraper });
  expect(res.status()).toBe(404);
  await page.goto("/k/nope1234");
  await expect(page.getByText("Kad tidak dijumpai")).toBeVisible();
  await expect(page.getByRole("link", { name: "Kembali ke laman utama" })).toHaveAttribute("href", "/");
});

test("unknown demo template is 404", async ({ page }) => {
  const res = await page.request.get("/demo/zzz", { headers: scraper });
  expect(res.status()).toBe(404);
  await page.goto("/demo/zzz");
  await expect(page.getByText("Kad tidak dijumpai")).toBeVisible();
});

test("demo template renders noindex", async ({ request }) => {
  const res = await request.get("/demo/melati");
  expect(res.status()).toBe(200);
  expect(await res.text()).toContain("noindex");
});

test("og image is a png", async ({ request }) => {
  const res = await request.get("/aiman-aisyah/opengraph-image");
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("image/png");
});

test("home page links to the six template demos", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "walimatul.my" })).toBeVisible();
  await expect(
    page.getByText("Kad kahwin digital yang cantik — akan dilancarkan tidak lama lagi."),
  ).toBeVisible();
  for (const [id, name] of [
    ["melati", "Melati"],
    ["kenanga", "Kenanga"],
    ["teratai", "Teratai"],
    ["cempaka", "Cempaka"],
    ["mawar", "Mawar"],
    ["seroja", "Seroja"],
    ["sekolah", "Sekolah"],
  ]) {
    await expect(page.getByRole("link", { name })).toHaveAttribute("href", `/demo/${id}`);
  }
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width).toBeLessThanOrEqual(360);
});
