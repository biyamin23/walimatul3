import { describe, expect, it } from "vitest";
import { siteOrigin } from "@/lib/site";

const env = (vars: Record<string, string>) => vars as unknown as NodeJS.ProcessEnv;

describe("siteOrigin", () => {
  it("prefers NEXT_PUBLIC_SITE_URL", () => {
    expect(
      siteOrigin(env({ NEXT_PUBLIC_SITE_URL: "https://kad.example/", VERCEL_PROJECT_PRODUCTION_URL: "x.vercel.app" })),
    ).toBe("https://kad.example");
  });

  it("falls back to the Vercel production domain", () => {
    expect(siteOrigin(env({ NODE_ENV: "production", VERCEL_PROJECT_PRODUCTION_URL: "walimatul.vercel.app" }))).toBe(
      "https://walimatul.vercel.app",
    );
  });

  it("falls back to walimatul.my in production and localhost in development", () => {
    expect(siteOrigin(env({ NODE_ENV: "production" }))).toBe("https://walimatul.my");
    expect(siteOrigin(env({ NODE_ENV: "development" }))).toBe("http://localhost:3000");
  });
});
