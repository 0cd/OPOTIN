import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      "/conversation": "http://localhost:3000",
      "/feedback": "http://localhost:3000",
    },
  },
});
