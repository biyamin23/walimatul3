import { expect, test, type Page } from "@playwright/test";

const TEMPLATES = ["melati", "kenanga", "teratai", "cempaka", "mawar", "seroja", "sekolah"];
const SAMPLES = ["default", "long", "minimal", "three"] as const;
const WIDTH = 360;

const url = (id: string, sample: string) =>
  `/demo/${id}${sample === "default" ? "" : `?sample=${sample}`}`;

/**
 * Collect JS / React errors. Third-party resource failures (e.g. the YouTube embed
 * offline) are ignored, but the bundled demo gallery images must load.
 */
function trackErrors(page: Page) {
  const errors: string[] = [];
  const isGallery = (url: string) => url.includes("/demo/gallery/");
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() !== "error") return;
    const text = m.text();
    if (/Failed to load resource/i.test(text) && !isGallery(m.location().url)) return;
    errors.push(`console: ${text}`);
  });
  page.on("response", (r) => {
    if (isGallery(r.url()) && r.status() >= 400) errors.push(`http ${r.status()}: ${r.url()}`);
  });
  page.on("requestfailed", (r) => {
    if (isGallery(r.url())) errors.push(`failed: ${r.url()}`);
  });
  return errors;
}

async function scrollToBottom(page: Page) {
  // Step through so lazy/in-view animations run, then settle.
  await page.evaluate(async () => {
    const step = window.innerHeight * 0.8;
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo(0, document.documentElement.scrollHeight);
  });
  await page.waitForTimeout(300);
}

async function overflow(page: Page, width: number) {
  return page.evaluate((w) => {
    const sel = (el: Element) => {
      let s = el.tagName.toLowerCase();
      if (el.id) s += `#${el.id}`;
      const c = typeof el.className === "string" ? el.className.trim().split(/\s+/).slice(0, 3).join(".") : "";
      return c ? `${s}.${c}` : s;
    };
    const offenders: string[] = [];
    for (const el of Array.from(document.body.querySelectorAll("*"))) {
      const cs = getComputedStyle(el);
      if (cs.position === "fixed" || cs.display === "none" || cs.visibility === "hidden") continue;
      // Clipped by an overflow-hidden/clip ancestor (e.g. drifting ambient particles): not visible overflow.
      let clipped = false;
      for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
        const ox = getComputedStyle(a).overflowX;
        if (ox === "hidden" || ox === "clip") { clipped = true; break; }
      }
      if (clipped) continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;
      if (r.right > w + 0.5 || r.left < -0.5) {
        offenders.push(`${sel(el)} [${Math.round(r.left)}..${Math.round(r.right)}]`);
      }
    }
    return { scrollWidth: document.documentElement.scrollWidth, offenders: offenders.slice(0, 10) };
  }, width);
}

for (const id of TEMPLATES) {
  for (const sample of SAMPLES) {
    test(`${id} / ${sample} fits 360px without errors`, async ({ page }) => {
      const errors = trackErrors(page);
      await page.goto(url(id, sample));
      await page.getByRole("button", { name: "Buka Kad" }).click();
      await expect(page.locator("#invitation-title")).toBeVisible();
      await page.waitForTimeout(1500);
      await scrollToBottom(page);
      const o = await overflow(page, WIDTH);
      expect(o.scrollWidth, `scrollWidth; offenders: ${o.offenders.join(" | ")}`).toBeLessThanOrEqual(WIDTH);
      expect(o.offenders, "elements past 360px").toEqual([]);
      expect(errors).toEqual([]);
      if (sample === "default") {
        const loaded = await page.$$eval('img[alt^="Galeri"]', (imgs) =>
          imgs.map((i) => (i as HTMLImageElement).complete && (i as HTMLImageElement).naturalWidth > 0),
        );
        expect(loaded.length).toBeGreaterThan(0);
        expect(loaded.every(Boolean), "gallery images loaded").toBe(true);
      }
    });
  }

  test(`${id} reduced motion shows invitation within 300ms`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(url(id, "default"));
    await page.getByRole("button", { name: "Buka Kad" }).click();
    await expect(page.locator("#invitation-title")).toBeVisible({ timeout: 300 });
  });
}

const LONG_GUEST = "Yang Berbahagia Dato' Seri Haji Muhammad Syafiq Hakimi bin Abdul Rahman sekeluarga";

for (const id of TEMPLATES) {
  test(`${id} opening keeps long names and a long guest inside the cover's text area`, async ({ page }) => {
    await page.goto(`/demo/${id}?sample=long&guest=${encodeURIComponent(LONG_GUEST)}`);
    const button = page.getByRole("button", { name: "Buka Kad" });
    await expect(button).toBeVisible();
    await page.waitForTimeout(500); // fonts settle
    const fit = await page.evaluate(() => {
      const band = document.querySelector<HTMLElement>("[data-cover-band]")!;
      const cs = getComputedStyle(band);
      const r = band.getBoundingClientRect();
      const area = {
        top: r.top + parseFloat(cs.paddingTop),
        bottom: r.bottom - parseFloat(cs.paddingBottom),
      };
      const parts = Array.from(band.querySelectorAll("[data-cover-content]")).map((el) => el.getBoundingClientRect());
      return {
        bandHeight: r.height,
        viewport: window.innerHeight,
        area,
        top: Math.min(...parts.map((p) => p.top)),
        bottom: Math.max(...parts.map((p) => p.bottom)),
        parts: parts.length,
      };
    });
    expect(fit.parts).toBe(3);
    // The band did not have to grow (and scroll): everything fits the painting's empty space.
    expect(fit.bandHeight, JSON.stringify(fit)).toBeLessThanOrEqual(fit.viewport + 1);
    expect(fit.top, JSON.stringify(fit)).toBeGreaterThanOrEqual(fit.area.top - 1);
    expect(fit.bottom, JSON.stringify(fit)).toBeLessThanOrEqual(fit.area.bottom + 1);
    await expect(button).toBeInViewport();
    await button.click();
    await expect(page.locator("#invitation-title")).toBeVisible();
  });
}

test.describe("screenshots", () => {
  test.skip(!process.env.SCREENSHOTS, "set SCREENSHOTS=1 to regenerate");
  for (const id of TEMPLATES) {
    test(`screenshot ${id}`, async ({ page }) => {
      await page.goto(url(id, "default"));
      await page.getByRole("button", { name: "Buka Kad" }).click();
      await page.waitForTimeout(1600);
      await scrollToBottom(page);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(300);
      await page.screenshot({ path: `tests/e2e/__screenshots__/${id}.png`, fullPage: true });
    });
  }
});
