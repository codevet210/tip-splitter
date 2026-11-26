import { defineConfig } from "vite";

// Relative base so the built site works on GitHub Pages under any repo name.
export default defineConfig({
  base: "./",
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
