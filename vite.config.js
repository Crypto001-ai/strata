import { defineConfig } from "vite";

export default defineConfig({
  // Relative asset paths, so the built site works from any folder or subpath.
  base: "./",
  server: { host: "127.0.0.1", port: 5173 },
  preview: { host: "127.0.0.1", port: 4173 },
});
