import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "on-first-retry",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    // Modo desarrollo: base en memoria, WhatsApp falso y direcciones simuladas (sin servicios externos).
    command: `npm run dev:local -- -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    // Los enlaces absolutos (ingreso de prueba, encuesta) se arman con APP_URL: debe ser este puerto.
    env: { APP_URL: `http://localhost:${PORT}` },
    timeout: 180_000,
  },
});
