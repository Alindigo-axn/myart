import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

// `npm run build` makes a normal site for hosting in dist/.
// `npm run build:single` packs everything into one HTML file in dist-single/.
export default defineConfig(({ mode }) => ({
  // Relative addresses, so the site also works from a folder of a host.
  base: "./",
  plugins: [react(), tailwindcss(), ...(mode === "single" ? [viteSingleFile()] : [])],
  build: { outDir: mode === "single" ? "dist-single" : "dist" },
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
}));
