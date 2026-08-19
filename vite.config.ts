import { defineConfig } from "vitest/config";

export default defineConfig({
  base: process.env.GITHUB_PAGES ? "/hexvshex/" : "/",
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
