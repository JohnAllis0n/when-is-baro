import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: "./",
  server: {
    warmup: {
      // Imports are pre-transformed from here, so the entry is enough.
      clientFiles: ["./src/main.tsx"],
    },
  },
});
