import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: [],
      manifest: {
        name: "CYCLING COACH",
        short_name: "CYCLING COACH",
        description: "Tu entrenador de ciclismo y fuerza",
        theme_color: "#101815",
        background_color: "#101815",
        display: "standalone",
        start_url: "/",
        icons: []
      }
    })
  ]
});