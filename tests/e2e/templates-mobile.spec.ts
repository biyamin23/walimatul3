import { expect, test, type Page } from "@playwright/test";

const TEMPLATES = ["melati", "kenanga", "teratai", "cempaka", "mawar", "seroja"];
const SAMPLES = ["default", "long", "minimal", "three"] as const;
const WIDTH = 360;

const url = (id: string, sample: string) =>
  `/demo/${id}${sample === "default" ? "" : `?sample=${sample}`}`;

/** Collect real JS / React errors; resource-load failures (404 demo images) are ignored. */
function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() !== "error") return;
    const text = m.text();
    if (/Failed to load resource/i.test(text)) return;
    errors.push(`console: ${text}`);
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
    });
  }

  test(`${id} reduced motion shows invitation within 300ms`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(url(id, "default"));
    await page.getByRole("button", { name: "Buka Kad" }).click();
    await expect(page.locator("#invitation-title")).toBeVisible({ timeout: 300 });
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
