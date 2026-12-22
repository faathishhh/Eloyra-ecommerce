
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],

  server: {
    host: "0.0.0.0",

    allowedHosts: [
      "6b58081v-5173.inc1.devtunnels.ms",
    ],

    proxy: {
      "/api": {
        target: "https://6b58081v-8000.inc1.devtunnels.ms",
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
    },
  },
});
