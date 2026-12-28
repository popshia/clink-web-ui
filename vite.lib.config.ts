import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import pkg from "./package.json" with { type: "json" };

const external = Object.keys({ ...pkg.dependencies, ...pkg.peerDependencies });

export default defineConfig({
  plugins: [
    react(),
    {
      name: "c-link-css",
      closeBundle() {
        copyFileSync("src/styles/fonts.css", "dist/fonts.css");
        // Tailwind skips node_modules, so the theme points it to the components.
        const theme = readFileSync("src/styles/theme.css", "utf8");
        const animation = readFileSync("src/styles/animation.css", "utf8");
        writeFileSync("dist/theme.css", `${theme}\n${animation}\n/* Lets Tailwind find the classes that the components use. */\n@source ".";\n`);
      },
    },
  ],
  build: {
    target: "es2022",
    minify: false,
    lib: {
      entry: { index: "src/index.ts", icons: "src/icons.ts" },
      formats: ["es"],
    },
    rolldownOptions: {
      external: (id) => external.some((name) => id === name || id.startsWith(`${name}/`)),
      output: { preserveModules: true, preserveModulesRoot: "src", entryFileNames: "[name].js", banner: '"use client";' },
    },
  },
});
