import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..");
const COULEUR_FOND = "#0b0f0c";
const FOND_ARRONDI = `<rect width="512" height="512" rx="116" fill="${COULEUR_FOND}"/>`;
const FOND_PLEIN = `<rect width="512" height="512" fill="${COULEUR_FOND}"/>`;
const DENSITES_ANDROID = Object.freeze({ mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 });

const logo = readFileSync(join(RACINE, "public/favicon.svg"), "utf8");
const logoPleinCadre = logo.replace(FOND_ARRONDI, FOND_PLEIN);

const extraireDessin = (svg) => svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");

const envelopper = (dessin, echelle, fond) => {
  const decalage = (512 * (1 - echelle)) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${fond}<g transform="translate(${decalage} ${decalage}) scale(${echelle})">${dessin}</g></svg>`;
};

const logoReduit = (echelle, avecFond = true) =>
  envelopper(extraireDessin(logoPleinCadre).replace(FOND_PLEIN, ""), echelle, avecFond ? FOND_PLEIN : "");

const dessiner = async (svg, taille, destination) => {
  mkdirSync(dirname(destination), { recursive: true });
  await sharp(Buffer.from(svg), { density: 384 }).resize(taille, taille).png({ compressionLevel: 9 }).toFile(destination);
  console.log("✓", destination.replace(`${RACINE}/`, ""), `${taille}×${taille}`);
};

const genererIconesWeb = async () => {
  await dessiner(logo, 192, join(RACINE, "public/icons/icon-192.png"));
  await dessiner(logo, 512, join(RACINE, "public/icons/icon-512.png"));
  await dessiner(logoReduit(0.8), 512, join(RACINE, "public/icons/icon-maskable-512.png"));
  await dessiner(logoPleinCadre, 180, join(RACINE, "public/icons/apple-touch-icon.png"));
};

const genererIconeMac = () => dessiner(envelopper(extraireDessin(logo), 0.8, ""), 1024, join(RACINE, "build/icon.png"));

const genererIconeIos = async () => {
  const dossier = join(RACINE, "ios/App/App/Assets.xcassets/AppIcon.appiconset");
  if (existsSync(dossier)) await dessiner(logoPleinCadre, 1024, join(dossier, "AppIcon-512@2x.png"));
};

const genererIconesAndroid = async (ressources) => {
  for (const [densite, facteur] of Object.entries(DENSITES_ANDROID)) {
    const dossier = join(ressources, `mipmap-${densite}`);
    await dessiner(logoPleinCadre, 48 * facteur, join(dossier, "ic_launcher.png"));
    await dessiner(logoReduit(0.92), 48 * facteur, join(dossier, "ic_launcher_round.png"));
    await dessiner(logoReduit(0.62, false), 108 * facteur, join(dossier, "ic_launcher_foreground.png"));
  }
};

const genererEcranDemarrage = async (fichier) => {
  const { width, height } = await sharp(fichier).metadata();
  const taille = Math.round(Math.min(width, height) * 0.28);
  const marque = await sharp(Buffer.from(logo), { density: 384 }).resize(taille, taille).png().toBuffer();
  await sharp({ create: { width, height, channels: 4, background: COULEUR_FOND } })
    .composite([{ input: marque, gravity: "center" }])
    .png({ compressionLevel: 9 })
    .toFile(`${fichier}.tmp`);
  renameSync(`${fichier}.tmp`, fichier);
  console.log("✓", fichier.replace(`${RACINE}/`, ""), `${width}×${height}`);
};

const genererEcransAndroid = async (ressources) => {
  const fichiers = readdirSync(ressources)
    .filter((dossier) => dossier.startsWith("drawable"))
    .map((dossier) => join(ressources, dossier, "splash.png"))
    .filter(existsSync);
  for (const fichier of fichiers) await genererEcranDemarrage(fichier);
};

const genererEcransIos = async () => {
  const dossier = join(RACINE, "ios/App/App/Assets.xcassets/Splash.imageset");
  if (!existsSync(dossier)) return;
  const fichiers = readdirSync(dossier).filter((nom) => nom.endsWith(".png"));
  for (const nom of fichiers) await genererEcranDemarrage(join(dossier, nom));
};

const ressourcesAndroid = join(RACINE, "android/app/src/main/res");

await genererIconesWeb();
await genererIconeMac();
await genererIconeIos();
if (existsSync(ressourcesAndroid)) {
  await genererIconesAndroid(ressourcesAndroid);
  await genererEcransAndroid(ressourcesAndroid);
}
await genererEcransIos();
