import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// https://vite.dev/config/
export default defineConfig({
  // Относительные пути: сайт работает и в подпапке /supreme-garbanzo/,
  // и на отдельном домене — ничего переписывать не нужно.
  base: "./",
  plugins: [react(), tailwindcss(), viteSingleFile()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  build: {
    // Собранный сайт кладём в docs/ — из этой папки GitHub Pages
    // раздаёт сайт (Settings → Pages → Deploy from a branch → /docs).
    outDir: "docs",
    // Картинка открытки (~190 КБ) встраивается в HTML:
    // на выходе получается один самодостаточный index.html.
    assetsInlineLimit: 1024 * 1024,
  },
});
