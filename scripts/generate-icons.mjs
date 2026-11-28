// Génère toutes les icônes (web, iOS, Android, macOS) à partir de public/favicon.svg.
// Usage : npm run icons
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const BG = '#0b0f0c';
const logo = readFileSync(join(root, 'public/favicon.svg'), 'utf8');

// Variante plein cadre (sans coins arrondis) : iOS et Android appliquent leur propre masque.
const fullBleed = logo.replace('<rect width="512" height="512" rx="116" fill="#0b0f0c"/>', `<rect width="512" height="512" fill="${BG}"/>`);

// Variante « safe zone » : le dessin réduit à ~66 % pour les icônes adaptatives / maskable.
function padded(scale, withBackground = true) {
  const inner = fullBleed
    .replace(/^<svg[^>]*>/, '')
    .replace(/<\/svg>\s*$/, '')
    .replace(`<rect width="512" height="512" fill="${BG}"/>`, '');
  const offset = (512 * (1 - scale)) / 2;
  const bg = withBackground ? `<rect width="512" height="512" fill="${BG}"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${bg}<g transform="translate(${offset} ${offset}) scale(${scale})">${inner}</g></svg>`;
}

async function render(svg, size, out) {
  mkdirSync(dirname(out), { recursive: true });
  await sharp(Buffer.from(svg), { density: 384 }).resize(size, size).png({ compressionLevel: 9 }).toFile(out);
  console.log('✓', out.replace(root + '/', ''), `${size}×${size}`);
}

// Web / PWA
await render(logo, 192, join(root, 'public/icons/icon-192.png'));
await render(logo, 512, join(root, 'public/icons/icon-512.png'));
await render(padded(0.8), 512, join(root, 'public/icons/icon-maskable-512.png'));
await render(fullBleed, 180, join(root, 'public/icons/apple-touch-icon.png'));

// macOS (Electron)
// Grille macOS : le carré arrondi occupe ~80 % de l'icône, avec une marge transparente.
const logoInner = logo.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
const macIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><g transform="translate(51.2 51.2) scale(0.8)">${logoInner}</g></svg>`;
await render(macIcon, 1024, join(root, 'build/icon.png'));

// iOS
const iosIcons = join(root, 'ios/App/App/Assets.xcassets/AppIcon.appiconset');
if (existsSync(iosIcons)) await render(fullBleed, 1024, join(iosIcons, 'AppIcon-512@2x.png'));

// Android
const androidRes = join(root, 'android/app/src/main/res');
if (existsSync(androidRes)) {
  const densities = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
  for (const [density, factor] of Object.entries(densities)) {
    const dir = join(androidRes, `mipmap-${density}`);
    await render(fullBleed, 48 * factor, join(dir, 'ic_launcher.png'));
    await render(padded(0.92), 48 * factor, join(dir, 'ic_launcher_round.png'));
    await render(padded(0.62, false), 108 * factor, join(dir, 'ic_launcher_foreground.png'));
  }
}

// Écrans de démarrage : logo centré sur fond sombre, aux dimensions déjà présentes.
async function splash(file) {
  const { width, height } = await sharp(file).metadata();
  const size = Math.round(Math.min(width, height) * 0.28);
  const mark = await sharp(Buffer.from(logo), { density: 384 }).resize(size, size).png().toBuffer();
  await sharp({ create: { width, height, channels: 4, background: BG } })
    .composite([{ input: mark, gravity: 'center' }])
    .png({ compressionLevel: 9 })
    .toFile(file + '.tmp');
  renameSync(file + '.tmp', file);
  console.log('✓', file.replace(root + '/', ''), `${width}×${height}`);
}

if (existsSync(androidRes)) {
  for (const dir of readdirSync(androidRes).filter((d) => d.startsWith('drawable'))) {
    const file = join(androidRes, dir, 'splash.png');
    if (existsSync(file)) await splash(file);
  }
}
const iosSplash = join(root, 'ios/App/App/Assets.xcassets/Splash.imageset');
if (existsSync(iosSplash)) {
  for (const name of readdirSync(iosSplash).filter((f) => f.endsWith('.png'))) await splash(join(iosSplash, name));
}
