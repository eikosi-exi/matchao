import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// Content Security Policy appliquée au build de production.
// En dev, Vite injecte des scripts inline (HMR) : la CSP n'est donc posée qu'au build.
const CSP = [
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
  'upgrade-insecure-requests',
].join('; ');

function contentSecurityPolicy(): Plugin {
  return {
    name: 'matchao-csp',
    apply: 'build',
    transformIndexHtml(html) {
      return html.replace(
        '<!--csp-->',
        `<meta http-equiv="Content-Security-Policy" content="${CSP}" />`,
      );
    },
  };
}

function listFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? listFiles(path) : [path];
  });
}

// Génère sw.js avec la liste complète des fichiers du build, pour que l'app
// soit entièrement disponible hors ligne dès sa première ouverture.
function serviceWorker(): Plugin {
  return {
    name: 'matchao-service-worker',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const publicDir = join(process.cwd(), 'public');
      const publicFiles = listFiles(publicDir).map((path) => relative(publicDir, path).split(sep).join('/'));
      const files = [...new Set([...Object.keys(bundle), ...publicFiles])]
        .filter((file) => !file.endsWith('.map') && file !== 'sw.js')
        .sort();

      const hash = createHash('sha256');
      for (const file of files) {
        const chunk = bundle[file];
        if (chunk?.type === 'chunk') hash.update(chunk.code);
        else if (chunk?.type === 'asset') hash.update(chunk.source);
        else hash.update(readFileSync(join(publicDir, file)));
      }

      const source = readFileSync(join(process.cwd(), 'sw/sw.js'), 'utf8')
        .replace('__CACHE_VERSION__', hash.digest('hex').slice(0, 12))
        .replace('__PRECACHE_FILES__', JSON.stringify(['./', ...files.map((f) => `./${f}`)], null, 2));
      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), contentSecurityPolicy(), serviceWorker()],
  build: {
    target: 'es2022',
    sourcemap: false,
    assetsInlineLimit: 0,
  },
  server: {
    port: 5173,
    strictPort: true,
  },
});
