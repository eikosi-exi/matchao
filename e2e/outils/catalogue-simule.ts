import type { Page, Route } from "@playwright/test";

const IMAGE_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64",
);

const creerSilenceWav = (secondes: number): Buffer => {
  const frequence = 8000;
  const donnees = frequence * secondes;
  const tampon = Buffer.alloc(44 + donnees);
  tampon.write("RIFF", 0);
  tampon.writeUInt32LE(36 + donnees, 4);
  tampon.write("WAVEfmt ", 8);
  tampon.writeUInt32LE(16, 16);
  tampon.writeUInt16LE(1, 20);
  tampon.writeUInt16LE(1, 22);
  tampon.writeUInt32LE(frequence, 24);
  tampon.writeUInt32LE(frequence, 28);
  tampon.writeUInt16LE(1, 32);
  tampon.writeUInt16LE(8, 34);
  tampon.write("data", 36);
  tampon.writeUInt32LE(donnees, 40);
  tampon.fill(128, 44);
  return tampon;
};

const SILENCE = creerSilenceWav(30);

const image = (id: string) => ({ "150x150": `https://images.simulees.test/${id}.png`, "480x480": `https://images.simulees.test/${id}.png` });

export const ARTISTE = { id: "a1", name: "Kyoto Beats", handle: "kyotobeats", track_count: 3, follower_count: 4200, is_verified: true, profile_picture: image("a1") };

const morceau = (numero: number, titre: string) => ({
  id: `m${numero}`,
  title: titre,
  duration: 120 + numero,
  genre: "Lo-Fi",
  play_count: 1000 * numero,
  is_streamable: true,
  access: { stream: true },
  artwork: image(`m${numero}`),
  user: { id: ARTISTE.id, name: ARTISTE.name, handle: ARTISTE.handle },
});

export const MORCEAUX = [morceau(1, "Thé vert"), morceau(2, "Pluie sur Kyoto"), morceau(3, "Fouet en bambou")];

const repondreJson = (route: Route, data: unknown) =>
  route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ data }) });

const repondreApi = (route: Route) => {
  const { pathname, searchParams } = new URL(route.request().url());
  if (pathname.endsWith("/stream")) return route.fulfill({ status: 200, contentType: "audio/wav", body: SILENCE });
  if (pathname === "/v1/users/search") return repondreJson(route, searchParams.get("query") === "aucun" ? [] : [ARTISTE]);
  if (pathname === "/v1/tracks/search") return repondreJson(route, searchParams.get("query") === "aucun" ? [] : MORCEAUX);
  if (pathname === `/v1/users/${ARTISTE.id}`) return repondreJson(route, ARTISTE);
  if (pathname === `/v1/users/${ARTISTE.id}/tracks`) return repondreJson(route, MORCEAUX);
  if (pathname === "/v1/tracks/trending") return repondreJson(route, MORCEAUX);
  return route.fulfill({ status: 404, contentType: "application/json", body: "{}" });
};

export const simulerCatalogue = async (page: Page): Promise<void> => {
  await page.route("https://api.audius.co/**", repondreApi);
  await page.route("https://images.simulees.test/**", (route) => route.fulfill({ status: 200, contentType: "image/png", body: IMAGE_PNG }));
};
