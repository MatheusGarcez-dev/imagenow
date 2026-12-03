import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath, URL } from "node:url";

/**
 * O primeiro banner já vem pronto no index.html. O JavaScript principal é pedido logo
 * depois da primeira pintura, para não disputar banda com o CSS e a imagem do hero.
 */
function deferEntryScript(): Plugin {
  return {
    name: "imagenow:defer-entry-script",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler: (html) =>
        html.replace(
          /<script type="module" crossorigin src="([^"]+)"><\/script>/,
          (_tag, src: string) =>
            `<script>requestAnimationFrame(function(){setTimeout(function(){var s=document.createElement("script");s.type="module";s.crossOrigin="";s.src=${JSON.stringify(src)};document.head.appendChild(s)},0)})</script>`,
        ),
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), deferEntryScript()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});
