import { defineConfig } from "@playwright/test";

const adresse = "http://localhost:5173";

export default defineConfig({
  testDir: "captures",
  reporter: [["list"]],
  use: { baseURL: adresse, reducedMotion: "reduce", locale: "fr-FR", colorScheme: "dark" },
  webServer: { command: "npm run dev", url: adresse, reuseExistingServer: true },
  projects: [{ name: "captures" }],
});
