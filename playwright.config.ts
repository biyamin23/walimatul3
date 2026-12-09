import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  webServer: {
    command: "npm run seed && npm run dev",
    port: 3000,
    reuseExistingServer: true,
  },
  use: { baseURL: "http://localhost:3000" },
  projects: [
    {
      name: "mobile",
      use: { viewport: { width: 360, height: 740 }, isMobile: true },
    },
  ],
});
