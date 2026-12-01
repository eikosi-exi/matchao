import { defineConfig } from "@playwright/test";

const adresse = "http://localhost:5173";

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: adresse,
    trace: "on-first-retry",
    reducedMotion: "reduce",
    locale: "fr-FR",
  },
  webServer: {
    command: "npm run dev",
    url: adresse,
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    {
      name: "compact",
      use: { viewport: { width: 390, height: 844 }, hasTouch: true },
    },
    {
      name: "medium",
      use: { viewport: { width: 768, height: 1024 } },
    },
    {
      name: "expanded",
      use: { viewport: { width: 1280, height: 800 } },
    },
    {
      name: "compact-sombre",
      use: { viewport: { width: 390, height: 844 }, hasTouch: true, colorScheme: "dark" },
    },
  ],
});
