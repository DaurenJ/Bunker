import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const here = fileURLToPath(new URL(".", import.meta.url));
const src = fileURLToPath(new URL("../src", import.meta.url));

// Политика безопасности, которую YouTube ставит на игру (для локальной проверки через preview).
const CSP =
  "default-src 'none'; script-src 'report-sample' 'self' 'unsafe-eval' 'unsafe-inline' blob: https://www.youtube.com/game_api/v0 https://www.youtube.com/game_api/v0/ https://www.youtube.com/game_api/v1 https://www.youtube.com/game_api/v1/; object-src 'none'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' blob: data:; media-src 'self' blob:; font-src 'self' data: https://fonts.googleapis.com https://fonts.gstatic.com; connect-src 'self' blob: data:; sandbox allow-pointer-lock allow-same-origin allow-scripts; base-uri 'self'; manifest-src 'self'; worker-src 'self' blob:";

// Статическая сборка для YouTube Playables: только игра, без сервера, авторизации и PWA.
export default defineConfig(({ command }) => ({
  root: here,
  base: "./",
  // В разработке картинки берутся из public/, в сборку их копирует scripts/build-playables.mjs (без PWA-файлов).
  publicDir: command === "serve" ? fileURLToPath(new URL("../public", import.meta.url)) : false,
  define: { "import.meta.env.VITE_PLAYABLES": "true" },
  resolve: { alias: { "@": src } },
  plugins: [tailwindcss(), react()],
  preview: {
    host: "127.0.0.1",
    port: 8080,
    strictPort: true,
    headers: { "Content-Security-Policy": CSP },
  },
  build: {
    outDir: fileURLToPath(new URL("../dist-playables", import.meta.url)),
    emptyOutDir: true,
    target: "es2020",
    modulePreload: { polyfill: false },
    assetsInlineLimit: 8192,
    sourcemap: false,
    // YouTube советует файлы до 512 КиБ: библиотеки, логика и отрисовка — отдельными файлами.
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes("node_modules")) return "vendor";
          if (id.includes("/src/game/sim/")) return "sim";
          if (id.includes("/src/game/render/") || id.includes("/src/game/city/")) return "render";
          return undefined;
        },
      },
    },
  },
}));
