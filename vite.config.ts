import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import svgr from "vite-plugin-svgr";

const POLITIQUE_SECURITE = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data: https:",
  "media-src 'self' https:",
  "connect-src 'self' https://api.audius.co",
  "font-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-src 'none'",
  "worker-src 'self'",
  "manifest-src 'self'",
  "upgrade-insecure-requests",
].join("; ");

const poserPolitiqueSecurite = (): Plugin => ({
  name: "matchao-politique-securite",
  apply: "build",
  transformIndexHtml: (html) =>
    html.replace(
      '<meta name="politique-securite" />',
      `<meta http-equiv="Content-Security-Policy" content="${POLITIQUE_SECURITE}" />`,
    ),
});

const listerFichiers = (dossier: string): string[] =>
  readdirSync(dossier).flatMap((nom) => {
    const chemin = join(dossier, nom);
    return statSync(chemin).isDirectory() ? listerFichiers(chemin) : [chemin];
  });

const genererServiceWorker = (): Plugin => ({
  name: "matchao-service-worker",
  apply: "build",
  enforce: "post",
  generateBundle(_options, paquet) {
    const dossierPublic = join(process.cwd(), "public");
    const fichiersPublics = listerFichiers(dossierPublic).map((chemin) => relative(dossierPublic, chemin).split(sep).join("/"));
    const fichiers = [...new Set([...Object.keys(paquet), ...fichiersPublics])]
      .filter((fichier) => !fichier.endsWith(".map") && fichier !== "sw.js")
      .sort();
    const empreinte = createHash("sha256");
    for (const fichier of fichiers) {
      const element = paquet[fichier];
      if (element?.type === "chunk") empreinte.update(element.code);
      else if (element?.type === "asset") empreinte.update(element.source);
      else empreinte.update(readFileSync(join(dossierPublic, fichier)));
    }
    const source = readFileSync(join(process.cwd(), "sw/sw.js"), "utf8")
      .replace("__CACHE_VERSION__", empreinte.digest("hex").slice(0, 12))
      .replace("__PRECACHE_FILES__", JSON.stringify(["./", ...fichiers.map((fichier) => `./${fichier}`)], null, 2));
    this.emitFile({ type: "asset", fileName: "sw.js", source });
  },
});

export default defineConfig({
  base: "./",
  plugins: [react(), svgr(), poserPolitiqueSecurite(), genererServiceWorker()],
  build: {
    target: "es2022",
    sourcemap: false,
    assetsInlineLimit: 0,
  },
  server: {
    port: 5173,
    strictPort: true,
  },
});
