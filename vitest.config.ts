import react from "@vitejs/plugin-react";
import svgr from "vite-plugin-svgr";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react(), svgr()],
  test: {
    environment: "jsdom",
    setupFiles: ["src/tests/initialisation.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
    restoreMocks: true,
    css: false,
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/**/fixtures/**", "src/main.tsx", "src/tests/**", "src/**/*.d.ts"],
      thresholds: {
        "src/**/domaine/**": { lines: 90, branches: 90 },
      },
    },
  },
});
