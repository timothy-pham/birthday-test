import { defineConfig } from "@playwright/test";
export default defineConfig({
  testMatch: "**/*.spec.ts",
  timeout: 60000,
  workers: 3,
  use: {
    baseURL: "http://127.0.0.1:5199/birthday-test/",
    reducedMotion: "reduce",
    hasTouch: true,
  },
  projects: ["chromium", "firefox", "webkit"].map((name) => ({
    name,
    use: { browserName: name as "chromium" },
  })),
  webServer: [
    {
      command:
        "BASE_PATH=/birthday-test/ vite preview --port 5199 --strictPort",
      url: "http://127.0.0.1:5199/birthday-test/",
    },
    {
      command: "vite --mode demo --port 5200 --strictPort",
      url: "http://127.0.0.1:5200/",
    },
  ],
});
