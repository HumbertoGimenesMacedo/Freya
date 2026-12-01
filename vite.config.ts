import { defineConfig } from "vitest/config";
import { latexPreRenderizado } from "./tex/plugin-tex.ts";

export default defineConfig({
  // caminhos relativos: o site funciona em qualquer endereço (GitHub Pages, servidor local, pasta)
  base: "./",
  plugins: [latexPreRenderizado()],
  build: { target: "es2020" },
  test: { include: ["test/**/*.test.ts"], environment: "node" },
});
