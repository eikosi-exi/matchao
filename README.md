<p align="center">
  <img src="public/icons/icon-512.png" width="112" alt="matchao" />
</p>

<h1 align="center">matchao</h1>

<p align="center">De la musique, rien que de la musique.<br/>Streaming musical sans publicité, sans compte et sans pistage.</p>

---

## Fonctionnalités

- **Recherche** de n'importe quel titre ou artiste, écoute intégrale et gratuite.
- **Pages artistes** avec toute la discographie disponible, lecture complète ou aléatoire.
- **Mixes par style** générés automatiquement sur l'accueil (Lo-Fi, Électro, Hip-Hop, House, Jazz…), renouvelés chaque semaine selon les tendances.
- **Playlists** : création, renommage, ajout/retrait de titres, suppression.
- **Lecteur** : lecture/pause, précédent/suivant, aléatoire, répétition (tout / un titre), barre de progression, volume, plein écran, contrôles sur l'écran verrouillé.
- **Historique** des écoutes récentes, effaçable à tout moment.
- Interface minimaliste, responsive (téléphone, tablette, ordinateur).

## Catalogue musical

matchao s'appuie sur le catalogue ouvert d'[Audius](https://audius.org) : des millions de titres mis en ligne directement par leurs artistes, diffusés légalement et gratuitement, en version intégrale. Aucune clé d'API n'est nécessaire.

> Les grandes maisons de disques (Universal, Sony, Warner) ne distribuent pas leur catalogue gratuitement : certains artistes très connus n'y apparaissent donc pas, ou seulement via des remix et reprises. Les intégrer nécessiterait des accords de licence payants.

## Confidentialité

- **Aucun compte**, aucune publicité, aucun outil d'analyse, aucun cookie.
- **Aucun serveur matchao** : il n'existe pas de base de données centrale à pirater. Playlists et historique sont stockés uniquement sur l'appareil.
- Seules les recherches et la lecture transitent vers le catalogue, sans identifiant, sans cookie (`credentials: omit`) et sans en-tête `Referer`.
- Aucune police, aucun script ni service tiers chargé.
- Android : sauvegarde cloud et transfert des données de l'app désactivés.

## Sécurité

Aucune application n'est invulnérable, mais matchao réduit au maximum la surface d'attaque :

| Mesure | Détail |
| --- | --- |
| Content Security Policy stricte | Scripts et styles uniquement depuis l'application, aucun `eval`, aucun script inline, connexions réseau limitées à `https://api.audius.co`. |
| HTTPS uniquement | Trafic en clair interdit sur Android (`network_security_config`), ATS par défaut sur iOS, `upgrade-insecure-requests`. |
| Validation des données | Toutes les réponses du catalogue et les données relues du stockage local sont validées, typées et tronquées ; seules les URL `https://` sont acceptées. |
| Aucun HTML injecté | Le rendu passe exclusivement par React (échappement automatique), jamais de `innerHTML`. |
| Routes validées | Identifiants vérifiés par expressions régulières avant tout appel réseau. |
| Bureau (Electron) durci | `contextIsolation`, `sandbox`, pas de Node.js dans la page, navigation et ouverture de fenêtres bloquées, permissions refusées, protocole `app://` protégé contre le *path traversal*, *fuses* de sécurité (pas de `RUN_AS_NODE`, intégrité de l'archive vérifiée). |
| Débogage désactivé | WebView non inspectable en production sur iOS/Android, outils de développement désactivés dans l'app de bureau empaquetée. |
| Dépendances minimales | Seulement React à l'exécution, versions figées. |
| Aucun secret dans le code | Pas de clé d'API ; fichiers de signature (`.keystore`, `.p12`, `.env`…) exclus par `.gitignore`. |

## Installation

Prérequis : [Node.js](https://nodejs.org) 20 ou plus.

```bash
npm install
npm run dev
```

L'application est disponible sur http://localhost:5173.

### Web (installable sur tous les appareils)

```bash
npm run build
```

Le dossier `dist/` peut être hébergé sur n'importe quel hébergeur statique en HTTPS. Depuis le navigateur, l'app s'installe comme une application : « Sur l'écran d'accueil » (iPhone, Safari), « Installer l'application » (Android, Chrome), « Ajouter au Dock » (Mac, Safari).

Dès la première ouverture, toute l'application est enregistrée sur l'appareil : elle continue de fonctionner même si le serveur qui l'héberge est éteint (la musique nécessite simplement une connexion internet). Les mises à jour sont récupérées automatiquement quand le serveur est de nouveau joignable.

Il est recommandé d'ajouter ces en-têtes HTTP chez l'hébergeur :

```
Content-Security-Policy: frame-ancestors 'none'
X-Content-Type-Options: nosniff
Referrer-Policy: no-referrer
Permissions-Policy: camera=(), microphone=(), geolocation=()
Strict-Transport-Security: max-age=63072000; includeSubDomains
```

### Android (Samsung, etc.)

Prérequis : Android Studio et un JDK 21.

```bash
npm run android
```

Android Studio s'ouvre : *Build → Generate Signed App Bundle / APK* pour produire l'APK ou l'AAB à publier sur le Play Store.

### iPhone / iPad

Prérequis : un Mac avec Xcode.

```bash
npm run ios
```

Dans Xcode, choisir son équipe de signature puis *Product → Archive* pour publier sur l'App Store ou TestFlight. La lecture en arrière-plan est déjà activée.

### Mac

```bash
npm run desktop       # lancer l'app de bureau
npm run desktop:mac   # générer le .dmg dans release/
```

Pour une distribution publique, signer et notariser l'app avec un certificat *Developer ID* Apple.

### Icônes

Toutes les icônes et écrans de démarrage sont générés à partir de `public/favicon.svg` :

```bash
npm run icons
```

## Structure

```
src/
├── api/audius.ts        client du catalogue + validation des données
├── lib/
│   ├── player.ts        moteur de lecture (file d'attente, aléatoire, répétition)
│   ├── library.ts       playlists et historique (stockage local)
│   ├── router.ts        navigation
│   ├── genres.ts        styles des mixes générés
│   └── …
├── components/          lecteur, listes de titres, navigation, cartes…
├── pages/               accueil, recherche, artiste, mix, bibliothèque, playlist
└── styles.css           thème matcha
electron/main.cjs        application de bureau
android/ · ios/          projets natifs (Capacitor)
```

## Droits

Les titres diffusés restent la propriété de leurs artistes et sont lus via le service de diffusion d'Audius.
