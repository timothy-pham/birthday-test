import { defineConfig } from "vite";
import { existsSync } from "node:fs";
export default defineConfig(({ command, mode }) => ({
  base: process.env.BASE_PATH || "/",
  publicDir: mode === "demo" && command === "build" ? false : "public",
  define: {
    __DEMO__: JSON.stringify(
      mode === "demo" ||
        (command === "serve" &&
          mode !== "production" &&
          !existsSync("public/encrypted/v1.json")),
    ),
  },
  server: {
    host: "127.0.0.1",
    fs: {
      deny: [
        "**/private-content/**",
        "**/.git/**",
        "**/.env*",
        "**/*.{crt,pem,key,zip}",
      ],
    },
  },
  build: { assetsInlineLimit: 0 },
}));
