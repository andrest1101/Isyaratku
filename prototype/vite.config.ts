import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { defineConfig } from "vite";

const root = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  root,
  publicDir: "public",
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
  },
  preview: {
    host: "127.0.0.1",
    port: 4173,
    strictPort: true,
  },
  build: {
    rollupOptions: {
      input: {
        home: resolve(root, "index.html"),
        cameraLandmark: resolve(root, "camera-landmark/index.html"),
        exportCheck: resolve(root, "export-check/index.html"),
      },
    },
  },
});
