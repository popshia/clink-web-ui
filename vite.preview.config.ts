import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  root: "preview",
  base: "./",
  plugins: [react(), tailwindcss()],
  build: { outDir: "../preview-dist", emptyOutDir: true, minify: true },
});
