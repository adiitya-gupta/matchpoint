import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  define: { __BUILD__: JSON.stringify(new Date(Date.now() + 19800000).toISOString().slice(0, 16).replace("T", " ")) },
  base: "./",
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: "MatchPoint", short_name: "MatchPoint", description: "Jobs and internships that fit your CV.",
        start_url: "./", scope: "./", display: "standalone", background_color: "#f4f5fb", theme_color: "#f4f5fb",
        icons: [{ src: "icon-192.png", sizes: "192x192", type: "image/png" }, { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" }],
      },
      workbox: {
        skipWaiting: true, clientsClaim: true, cleanupOutdatedCaches: true,
        globPatterns: ["**/*.{js,css,html,png,svg,woff2}"],
        navigateFallback: "index.html",
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        runtimeCaching: [{ urlPattern: /\/data\/jobs\.json$/, handler: "StaleWhileRevalidate", options: { cacheName: "mp-jobs" } }],
      },
    }),
  ],
  build: { outDir: "../v2", emptyOutDir: true, chunkSizeWarningLimit: 900 },
});
