<p align="center">
  <img src="public/icons/icon-512.png" width="112" alt="matchao" />
</p>

<h1 align="center">matchao</h1>

<p align="center">De la musique, rien que de la musique.<br/>Streaming musical sans publicité, sans compte et sans pistage.</p>

<p align="center">
  <img src="docs/captures/telephone.png" height="420" alt="matchao sur téléphone : lecteur plein écran" />
  &nbsp;
  <img src="docs/captures/ordinateur.png" height="420" alt="matchao sur ordinateur : accueil avec barre latérale et lecteur" />
</p>

---

## Objectif

Offrir une application d'écoute musicale simple et respectueuse : chercher n'importe quel titre ou artiste, l'écouter en entier gratuitement, découvrir des mixes par style et organiser ses propres playlists, sur iPhone, Android, Mac et dans le navigateur.

## Fonctionnalités

- **Recherche** de titres et d'artistes, écoute intégrale.
- **Pages artistes** avec toute la discographie disponible.
- **Mixes par style** générés sur l'accueil (Lo-Fi, Électro, Hip-Hop, House, Jazz…), renouvelés chaque semaine.
- **Playlists** : création, renommage, ajout et retrait de titres, suppression.
- **Lecteur** : aléatoire, répétition, plein écran, contrôles sur l'écran verrouillé.
- **Historique** d'écoute effaçable, fonctionnement hors ligne de l'interface (PWA).

## Catalogue musical

matchao s'appuie sur le catalogue ouvert d'[Audius](https://audius.org) : des millions de titres mis en ligne par leurs artistes, diffusés légalement et gratuitement, sans clé d'API. Les grandes maisons de disques ne distribuent pas leur catalogue gratuitement : certains artistes très connus n'y figurent que via des remix ou reprises.

## Confidentialité et sécurité

- Aucun compte, aucune publicité, aucun traceur, aucun cookie, aucun service tiers chargé (polices et icônes auto‑hébergées).
- Aucun serveur matchao : playlists et historique restent sur l'appareil.
- Content Security Policy stricte, HTTPS uniquement, données reçues validées et converties en types du domaine.
- Application de bureau Electron durcie (isolation, sandbox, fuses de sécurité) ; sauvegarde cloud désactivée sur Android.
- Aucun secret dans le dépôt.

## Architecture

MVVM + Repository, organisé par fonctionnalité :

```
src/
├── main.tsx                 point d'entrée : conteneur de dépendances, routeur
├── App.tsx · Coquille.tsx   routes (chargées à la demande) et mise en page globale
├── routes.ts                chemins typés
├── commun/                  injection, textes, formats, stockage, composants partagés
├── styles/                  jetons (tokens.css), typographie, composants, états
├── catalogue/               domaine (morceau, artiste, genre), repository Audius, cartes et listes
├── bibliotheque/            domaine (playlist), repository local, pages bibliothèque et playlist
├── lecteur/                 domaine (file de lecture), repository audio, barre et plein écran
├── accueil/ · recherche/ · artiste/ · mix/ · navigation/ · introuvable/
└── icones/                  Boxicons (SVG)
```

- **Domaine** : TypeScript pur, sans React ni API navigateur.
- **Données** : interfaces + implémentations (`CatalogueRepositoryAudius`, `BibliothequeRepositoryLocale`, `LecteurRepositoryAudio`).
- **ViewModels** : hooks `use…` exposant un état immuable (unions discriminées).
- **Interface** : composants React sans logique métier, textes centralisés dans `commun/textes.ts`.

## Développement

Prérequis : Node.js 20 ou plus.

```bash
npm install
npm run dev
```

## Qualité et tests

```bash
npm run check            # typage + ESLint + absence de commentaires + tests unitaires
npm run test             # tests unitaires et de composants (Vitest + Testing Library)
npm run test:couverture  # avec rapport de couverture (seuil de 90 % sur le domaine)
npm run test:e2e         # parcours Playwright + axe-core : téléphone, tablette, ordinateur, mode sombre
```

Les tests de bout en bout simulent le catalogue : ils ne dépendent pas du réseau.

## Build et plateformes

```bash
npm run build            # version web dans dist/ (installable comme application)
npm run android          # projet Android Studio (APK / AAB)
npm run ios              # projet Xcode (iPhone / iPad)
npm run bureau           # application de bureau
npm run bureau:mac       # .dmg dans release/
npm run icones           # régénère icônes et écrans de démarrage depuis public/favicon.svg
npm run captures         # régénère les captures du README
```

Pour publier : signer l'APK/AAB avec sa propre clé (Android), choisir son équipe de signature dans Xcode (iOS), signer et notariser le `.dmg` avec un certificat Developer ID (Mac). Pour la version web, ajouter chez l'hébergeur les en-têtes `Content-Security-Policy: frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer` et `Strict-Transport-Security`.

## Crédits

| Ressource | Source | Licence |
| --- | --- | --- |
| Icônes | [Boxicons v2.1.4](https://github.com/atisawd/boxicons) | MIT |
| Police d'interface | [Archivo](https://fonts.google.com/specimen/Archivo) | SIL Open Font License 1.1 |
| Police des données | [JetBrains Mono](https://www.jetbrains.com/lp/mono/) | SIL Open Font License 1.1 |
| Catalogue musical | [Audius](https://audius.org) | Titres propriété de leurs artistes |
