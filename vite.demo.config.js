// Click-Dummy als eine einzelne HTML-Datei: npx vite build --config vite.demo.config.js
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import Vue from "@vitejs/plugin-vue";
import textSuggestions from "./demo/texts.plugin.js";

const usageTerms = readFileSync(new URL("./public/dataProtection-usageTerms.html", import.meta.url), "base64");

const singleFile = {
  name: "single-file",
  enforce: "post",
  // vuedraggable searches the page for its own source code, which blocks Safari in a single large file
  transform(code, id) {
    if (id.includes("vuedraggable")) {
      return code.replaceAll("scriptLocation === currentLocation", "false");
    }
  },
  generateBundle(options, bundle) {
    const html = Object.values(bundle).find((file) => file.fileName.endsWith(".html"));
    html.source = html.source.replace("<title>openWB</title>", "<title>openWB Einstellungen – Click-Dummy</title>");
    for (const file of Object.values(bundle)) {
      if (file.fileName.endsWith(".css")) {
        html.source = html.source.replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${file.source}</style>`);
        delete bundle[file.fileName];
      } else if (file.type === "chunk") {
        const code = file.code
          .replace(/__VITE_PRELOAD__\w*/g, "[]")
          .replace("dataProtection-usageTerms.html", `data:text/html;base64,${usageTerms}`)
          .replace(/<\/script/g, "<\\/script")
          .replace(/<!--/g, "<\\!--");
        html.source = html.source
          .replace(/<script type="module"[^>]*><\/script>/, "")
          .replace("</body>", () => `<script type="module">${code}</script></body>`);
        delete bundle[file.fileName];
      }
    }
  },
};

export default defineConfig({
  plugins: [textSuggestions(), Vue(), singleFile],
  base: "./",
  publicDir: false,
  resolve: {
    alias: {
      mqtt: fileURLToPath(new URL("./demo/mqtt.js", import.meta.url)),
      "/img": fileURLToPath(new URL("./public/img", import.meta.url)),
    },
  },
  build: {
    outDir: "dist-demo",
    modulePreload: false,
    assetsInlineLimit: 1e8,
    cssCodeSplit: false,
    rolldownOptions: { output: { codeSplitting: false } },
  },
});
