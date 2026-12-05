# ⚡ EV Tunisia

**Application web de localisation et de gestion des bornes de recharge pour voitures électriques en Tunisie.**
*Localisez • Trouvez • Rechargez*

Projet React JS : les données sont manipulées avec les méthodes JavaScript **`map()`**, **`filter()`** et **`reduce()`** pour générer dynamiquement les interfaces.

![Page d'accueil d'EV Tunisia](docs/captures/accueil.jpg)

## Fonctionnalités

| Module | Fonctionnalités |
|---|---|
| 🗺️ **Module cartographique** | Carte interactive de la Tunisie (Leaflet), marqueurs colorés selon le statut, zoom et popup au clic, fond vectoriel hors ligne ou OpenStreetMap |
| 📋 **Module des bornes** | Liste des bornes, fiche technique détaillée (10 caractéristiques), simulateur de coût et de durée de recharge |
| 🔍 **Module de recherche** | Recherche par nom, ville ou gouvernorat (sans accents), filtres de disponibilité, de puissance et de connecteur, tri |
| 📊 **Module statistique** | 8 indicateurs et 4 graphiques calculés automatiquement avec `reduce()`, bornes remarquables |

L'interface est **responsive** : sur téléphone, une barre de navigation apparaît en bas de l'écran.

## Utilisation hors ligne (sans serveur)

Ouvrez simplement **[`livrables/EV-Tunisia-hors-ligne.html`](livrables/EV-Tunisia-hors-ligne.html)** par double-clic : l'application complète (code, styles, polices, carte vectorielle de la Tunisie et données) tient dans ce seul fichier. Il ne faut **ni serveur, ni Node.js, ni connexion internet**. Seul le fond de carte optionnel « Plan (OSM) » a besoin d'internet ; il est désactivé automatiquement hors connexion.

Pour régénérer ce fichier après une modification du code :

```bash
npm run build:hors-ligne   # → dist-hors-ligne/index.html
```

## Démarrage (développement)

Prérequis : [Node.js](https://nodejs.org) 18 ou plus récent.

```bash
cd ev-tunisia
npm install
npm run dev      # http://localhost:5173
npm test         # 8 tests unitaires
npm run build    # version de production dans dist/
```

## map(), filter() et reduce()

```js
// map() : une carte par borne et un marqueur par borne
bornes.map((b) => <CarteBorne key={b.id} borne={b} />);

// filter() : recherche et filtres (src/utils/filtres.js)
bornes.filter((b) => b.statut === 'disponible');

// reduce() : indicateurs (src/utils/statistiques.js)
bornes.reduce((total, b) => total + b.puissance, 0);
```

## Structure

```text
ev-tunisia/
├── src/
│   ├── data/          bornes.js (20 bornes), region.json (contours), constantes.js
│   ├── utils/         filtres.js (filter/sort), statistiques.js (reduce), format.js, tests
│   ├── components/    CarteTunisie, ListeBornes, BarreRecherche, Navigation…
│   └── pages/         Accueil, Carte, Bornes, DetailBorne, Statistiques
├── docs/
│   ├── conception.md  dossier de conception (UML)
│   ├── diagrams/      cas d'utilisation, classes, séquences, activité, architecture
│   └── captures/      captures d'écran
└── livrables/         application hors ligne (HTML), présentation PowerPoint, conception (Word, PDF)
```

## Livrables

- 💻 [Application hors ligne — un seul fichier HTML](livrables/EV-Tunisia-hors-ligne.html)
- 📊 [Présentation PowerPoint](livrables/EV-Tunisia-Presentation.pptx)
- 📐 [Dossier de conception — Word](livrables/EV-Tunisia-Conception.docx) · [PDF](livrables/EV-Tunisia-Conception.pdf) · [Markdown](docs/conception.md)

## Captures

| Carte | Recherche et filtres |
|---|---|
| ![Carte](docs/captures/carte-popup.jpg) | ![Filtres](docs/captures/filtres.jpg) |
| **Fiche technique** | **Statistiques** |
| ![Fiche technique](docs/captures/detail.jpg) | ![Statistiques](docs/captures/statistiques.jpg) |

## Technologies

React 18 · Vite 6 · React Router 6 (HashRouter) · Leaflet 1.9 / React Leaflet 4 · Lucide · Node test runner

## Données

Les bornes, opérateurs, tarifs et disponibilités sont des **données de démonstration** créées pour le projet ; seules les coordonnées des villes sont réelles. Contours des pays : [Natural Earth](https://www.naturalearthdata.com/) (domaine public) via `world-atlas`.
