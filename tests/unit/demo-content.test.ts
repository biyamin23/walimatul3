import { describe, expect, it } from "vitest";
import { demoContent } from "@/lib/content/demo";
import { minimalContent, sampleContent } from "@/lib/content/fixtures";

describe("demoContent", () => {
  it("swaps the gallery for the bundled placeholders and drops the music", () => {
    const c = demoContent(sampleContent, "http://localhost:3000");
    expect(c.extras.gallery).toEqual(
      [1, 2, 3, 4, 5, 6].map((n) => `http://localhost:3000/demo/gallery/${n}.svg`),
    );
    expect(c.extras.musicUrl).toBeUndefined();
    expect(c.extras.videoUrl).toBe(sampleContent.extras.videoUrl);
    // The fixture itself is untouched.
    expect(sampleContent.extras.gallery[0]).toBe("https://walimatul.my/demo/gallery/1.jpg");
    expect(sampleContent.extras.musicUrl).toBeDefined();
  });

  it("keeps an empty gallery empty", () => {
    expect(demoContent(minimalContent, "https://walimatul.my").extras.gallery).toEqual([]);
  });
});
