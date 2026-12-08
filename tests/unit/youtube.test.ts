import { describe, expect, it } from "vitest";
import { youtubeEmbedUrl } from "@/lib/youtube";

const EMBED = "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ";

describe("youtubeEmbedUrl", () => {
  it.each([
    "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    "https://youtube.com/watch?v=dQw4w9WgXcQ&t=42s",
    "https://m.youtube.com/watch?v=dQw4w9WgXcQ",
    "https://youtu.be/dQw4w9WgXcQ",
    "https://youtu.be/dQw4w9WgXcQ?si=abc",
    "https://www.youtube.com/embed/dQw4w9WgXcQ",
    "https://www.youtube.com/shorts/dQw4w9WgXcQ",
  ])("builds a privacy-enhanced embed URL from %s", (url) => {
    expect(youtubeEmbedUrl(url)).toBe(EMBED);
  });

  it.each([
    "https://vimeo.com/123456",
    "https://www.youtube.com/watch?v=bad",
    "https://evil.example/watch?v=dQw4w9WgXcQ",
    "not a url",
  ])("returns null for %s", (url) => {
    expect(youtubeEmbedUrl(url)).toBeNull();
  });
});
