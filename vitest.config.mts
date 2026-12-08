import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const alias = { "@": fileURLToPath(new URL(".", import.meta.url)) };
const setupFiles = ["./tests/setup.ts"];

export default defineConfig({
  plugins: [react()],
  test: {
    projects: [
      {
        extends: true,
        resolve: { alias },
        test: {
          name: "unit",
          environment: "node",
          include: ["tests/unit/**/*.test.{ts,tsx}"],
          setupFiles,
          // Each PGlite-backed test boots a fresh in-memory Postgres; under a full
          // parallel run that can exceed the 10 s default on slower machines.
          hookTimeout: 30_000,
        },
      },
      {
        extends: true,
        resolve: { alias },
        test: {
          name: "components",
          environment: "jsdom",
          include: ["tests/components/**/*.test.{ts,tsx}"],
          setupFiles,
        },
      },
    ],
  },
});
