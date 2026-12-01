import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join } from "node:path";
import ts from "typescript";

const racine = process.argv[2] ?? "src";
const extensionsScript = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"]);
const extensionsStyle = new Set([".css"]);
const commentaireStyle = /\/\*[\s\S]*?\*\//g;

const fichiersDe = (dossier) =>
  readdirSync(dossier).flatMap((nom) => {
    const chemin = join(dossier, nom);
    return statSync(chemin).isDirectory() ? fichiersDe(chemin) : [chemin];
  });

const numeroLigne = (contenu, position) => contenu.slice(0, position).split("\n").length;

const positionsCommentairesScript = (contenu) => {
  const scanner = ts.createScanner(ts.ScriptTarget.Latest, false, ts.LanguageVariant.JSX, contenu);
  const positions = [];
  for (let jeton = scanner.scan(); jeton !== ts.SyntaxKind.EndOfFileToken; jeton = scanner.scan()) {
    if (jeton === ts.SyntaxKind.SingleLineCommentTrivia || jeton === ts.SyntaxKind.MultiLineCommentTrivia) {
      positions.push(scanner.getTokenStart());
    }
  }
  return positions;
};

const positionsCommentairesStyle = (contenu) =>
  [...contenu.matchAll(commentaireStyle)].map((correspondance) => correspondance.index);

const anomaliesDe = (chemin) => {
  const contenu = readFileSync(chemin, "utf8");
  const positions = extensionsStyle.has(extname(chemin))
    ? positionsCommentairesStyle(contenu)
    : positionsCommentairesScript(contenu);
  return positions.map((position) => `${chemin}:${numeroLigne(contenu, position)}`);
};

const estAnalysable = (chemin) => extensionsScript.has(extname(chemin)) || extensionsStyle.has(extname(chemin));

const anomalies = fichiersDe(racine).filter(estAnalysable).flatMap(anomaliesDe);

if (anomalies.length > 0) {
  console.error("Commentaires détectés (interdits par la spec) :");
  anomalies.forEach((anomalie) => console.error(`  ${anomalie}`));
  process.exit(1);
}

console.log("Aucun commentaire détecté.");
