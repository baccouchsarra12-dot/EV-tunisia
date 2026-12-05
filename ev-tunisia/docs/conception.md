---
title: "EV Tunisia — Dossier de conception"
subtitle: "Application web de localisation et de gestion des bornes de recharge pour voitures électriques en Tunisie"
author: "Réalisé par : [Nom Prénom] — Encadré par : [Nom de l'enseignant]"
date: "Année universitaire 2026–2027"
lang: fr
---

# 1. Présentation générale du projet

Avec le développement de la mobilité électrique, les conducteurs de voitures électriques ont besoin de solutions leur permettant de **localiser** facilement les bornes de recharge, de connaître leur **disponibilité** et de **consulter les informations** relatives à chaque station.

En Tunisie, une plateforme qui centralise ces informations facilite les déplacements entre les différentes régions du pays. **EV Tunisia** est une application web développée avec **React JS** qui permet de consulter les bornes de recharge disponibles dans les villes tunisiennes. Elle exploite les méthodes JavaScript **`map()`**, **`filter()`** et **`reduce()`** pour manipuler les données et générer dynamiquement les interfaces.

## 1.1 Objectifs

| # | Objectif du cahier des charges | Réalisation dans EV Tunisia |
|---|---|---|
| O1 | Visualiser les bornes sur une carte interactive de la Tunisie | Page **Carte** : carte Leaflet, marqueurs colorés selon le statut, popup, zoom sur la borne choisie |
| O2 | Consulter la liste des bornes disponibles | Page **Bornes** : grille de cartes générée avec `map()` |
| O3 | Rechercher une borne par son nom ou sa ville | Champ de recherche (insensible à la casse et aux accents) — `filter()` |
| O4 | Filtrer les bornes selon leur disponibilité | Onglets *Toutes / Disponibles / Indisponibles* avec compteurs — `filter()` |
| O5 | Consulter les caractéristiques techniques | Page **Fiche technique** (`/bornes/:id`) + simulateur de recharge |
| O6 | Afficher des statistiques sur le réseau | Page **Statistiques** : 8 indicateurs, 4 graphiques, bornes remarquables |
| O7 | Calculer automatiquement des indicateurs | Module `statistiques.js` : tous les indicateurs sont calculés avec `reduce()` |

## 1.2 Les quatre modules

![Architecture fonctionnelle : les quatre modules](captures/accueil.jpg)

| Module | Rôle | Fichiers principaux |
|---|---|---|
| **Module cartographique** | Localisation des bornes sur la carte de la Tunisie | `pages/Carte.jsx`, `components/CarteTunisie.jsx` |
| **Module des bornes** | Consultation de la liste et des fiches techniques | `pages/Bornes.jsx`, `pages/DetailBorne.jsx`, `components/Composants.jsx` |
| **Module statistique** | Calcul des indicateurs avec `reduce()` | `pages/Statistiques.jsx`, `utils/statistiques.js` |
| **Module de recherche** | Recherche par nom/ville et filtrage | `components/BarreRecherche.jsx`, `utils/filtres.js` |

# 2. Analyse des besoins

## 2.1 Acteur

| Acteur | Description |
|---|---|
| **Conducteur** (utilisateur) | Propriétaire d'un véhicule électrique qui cherche une borne pour recharger, avant ou pendant un trajet. Il n'a pas besoin de compte : toutes les fonctionnalités sont publiques. |

## 2.2 Besoins fonctionnels

1. **BF1 — Carte interactive** : afficher toutes les bornes sur une carte de la Tunisie ; couleur du marqueur = statut (vert *disponible*, orange *occupée*, gris *maintenance*) ; clic sur un marqueur → zoom et popup (nom, ville, puissance, tarif, points libres, lien vers la fiche).
2. **BF2 — Liste des bornes** : afficher chaque borne sous forme de carte (nom, ville, statut, puissance, tarif, note, connecteurs, catégorie de recharge).
3. **BF3 — Recherche** : rechercher par nom, ville ou gouvernorat, sans tenir compte des majuscules ni des accents (« gabes » trouve « Gabès »).
4. **BF4 — Filtres** : filtrer par disponibilité, puissance minimale (≥ 22, ≥ 50, ≥ 100 kW) et type de connecteur ; trier par nom, puissance, prix ou note ; réinitialiser.
5. **BF5 — Fiche technique** : afficher puissance, type de courant (AC/DC), catégorie, connecteurs, points de charge, tarif, opérateur, horaires, année de mise en service, note et services.
6. **BF6 — Simulateur** : estimer le coût (kWh × tarif) et la durée (kWh ÷ puissance) d'une recharge, et comparer la borne à la moyenne du réseau.
7. **BF7 — Statistiques** : nombre de bornes, puissance installée, bornes disponibles, taux de disponibilité, prix moyen, points libres, villes couvertes, note moyenne, répartitions par ville / connecteur / type de courant / statut.

## 2.3 Besoins non fonctionnels

| Besoin | Mise en œuvre |
|---|---|
| **Ergonomie / responsive** | Mise en page adaptée au bureau, à la tablette et au téléphone (barre de navigation inférieure sur mobile, comme sur la maquette). |
| **Performance** | Calculs mémorisés avec `useMemo` ; aucune requête réseau pour les données ; build Vite optimisé. |
| **Maintenabilité** | Séparation données / logique / présentation ; fonctions pures testées ; composants réutilisables. |
| **Fiabilité** | 8 tests unitaires (`npm test`) sur la recherche, les filtres et les indicateurs. |
| **Accessibilité** | Libellés ARIA, contraste suffisant, navigation au clavier, focus visible. |
| **Portabilité** | `HashRouter` + `base: './'` : l'application fonctionne sur n'importe quel hébergement statique (GitHub Pages). |
| **Disponibilité hors ligne de la carte** | Fond de carte vectoriel embarqué (GeoJSON) ; le fond OpenStreetMap reste disponible en option. |

# 3. Diagramme de cas d'utilisation

![Diagramme de cas d'utilisation](diagrams/cas-utilisation.png)

## 3.1 Description textuelle — « Rechercher une borne par nom ou par ville »

| Rubrique | Description |
|---|---|
| **Acteur** | Conducteur |
| **Précondition** | L'application est ouverte sur la page *Bornes* ou *Carte*. |
| **Scénario nominal** | 1. Le conducteur saisit un nom ou une ville. 2. Le système filtre les bornes (`filter()`) à chaque frappe. 3. Le système met à jour la liste, les marqueurs et les compteurs des onglets. 4. Le conducteur affine avec les filtres de disponibilité, de puissance ou de connecteur. |
| **Scénario alternatif** | 3a. Aucune borne ne correspond : le système affiche « Aucune borne ne correspond à vos critères » et propose de réinitialiser les filtres. |
| **Postcondition** | Seules les bornes correspondant aux critères sont affichées. |

## 3.2 Description textuelle — « Consulter la fiche technique d'une borne »

| Rubrique | Description |
|---|---|
| **Acteur** | Conducteur |
| **Précondition** | Une borne est affichée dans la liste ou sur la carte. |
| **Scénario nominal** | 1. Le conducteur clique sur une carte de borne ou sur « Voir la fiche technique » dans la popup. 2. Le système affiche la route `/bornes/:id`. 3. Le système recherche la borne (`find()`) et affiche ses caractéristiques. 4. Le conducteur règle l'énergie à recharger ; le système calcule le coût et la durée. |
| **Scénario alternatif** | 2a. L'identifiant n'existe pas : le système affiche « Borne introuvable » avec un lien de retour. |

## 3.3 Description textuelle — « Consulter les statistiques du réseau »

| Rubrique | Description |
|---|---|
| **Acteur** | Conducteur |
| **Scénario nominal** | 1. Le conducteur ouvre l'onglet *Statistiques*. 2. Le système calcule tous les indicateurs avec `reduce()` (cas inclus « Calculer automatiquement les indicateurs »). 3. Le système affiche les cartes KPI, l'anneau de disponibilité, les graphiques en barres et les bornes remarquables. |
| **Postcondition** | Les valeurs affichées correspondent toujours aux données : modifier le fichier `bornes.js` met à jour toutes les statistiques. |

# 4. Diagrammes de classes

## 4.1 Modèle du domaine

![Diagramme de classes du domaine](diagrams/classes.png)

Dans l'application, une borne est représentée par un **objet JavaScript** ; la ville, le gouvernorat et l'opérateur sont des attributs texte de cet objet.

| Attribut | Type | Exemple | Description |
|---|---|---|---|
| `id` | nombre | `1` | Identifiant unique |
| `nom` | texte | `"Tunis Charging Center"` | Nom de la station |
| `ville` / `gouvernorat` | texte | `"Tunis"` | Localisation administrative |
| `adresse` | texte | `"Avenue Habib Bourguiba"` | Adresse postale |
| `latitude` / `longitude` | nombre | `36.8008` / `10.18` | Position GPS (WGS84) |
| `puissance` | nombre | `50` | Puissance maximale (kW) |
| `typeCourant` | `"AC"` \| `"DC"` | `"DC"` | Courant alternatif ou continu |
| `connecteurs` | tableau | `["CCS Combo 2", "Type 2"]` | Prises disponibles |
| `nombrePoints` / `pointsLibres` | nombre | `4` / `2` | Points de charge |
| `statut` | `"disponible"` \| `"occupee"` \| `"maintenance"` | `"disponible"` | État actuel |
| `prix` | nombre | `0.6` | Tarif (TND/kWh) |
| `operateur`, `horaires` | texte | `"EV Tunisia"`, `"24h/24"` | Exploitant, ouverture |
| `services` | tableau | `["Parking", "Wi-Fi"]` | Services sur place |
| `note` | nombre | `4.6` | Note des utilisateurs (/5) |
| `miseEnService` | nombre | `2023` | Année de mise en service |

## 4.2 Modules logiques

![Diagramme des modules logiques](diagrams/modules.png)

# 5. Diagrammes de séquence

## 5.1 Rechercher et filtrer les bornes

![Séquence « Rechercher et filtrer »](diagrams/sequence-recherche.png)

## 5.2 Consulter la fiche technique depuis la carte

![Séquence « Consulter la fiche technique »](diagrams/sequence-fiche.png)

## 5.3 Afficher les statistiques

![Séquence « Statistiques »](diagrams/sequence-stats.png)

# 6. Diagramme d'activité

![Diagramme d'activité — parcours du conducteur](diagrams/activite.png)

# 7. Architecture technique

## 7.1 Architecture en couches

![Architecture en couches de l'application](diagrams/architecture.png)

## 7.2 Choix technologiques

| Technologie | Version | Rôle |
|---|---|---|
| **React** | 18.3 | Bibliothèque d'interface (composants, état, hooks) |
| **Vite** | 6.3 | Serveur de développement et build de production |
| **React Router** | 6.30 | Navigation entre les pages (`HashRouter`) |
| **Leaflet + React Leaflet** | 1.9 / 4.2 | Carte interactive, marqueurs, popups |
| **Lucide React** | 0.468 | Icônes |
| **Natural Earth (world-atlas)** | — | Contours vectoriels de la Tunisie et des pays voisins |
| **Node test runner** | Node 18+ | Tests unitaires des fonctions pures |

## 7.3 Arborescence du projet

```text
ev-tunisia/
├── index.html
├── package.json
├── vite.config.js
├── public/favicon.svg
├── docs/                      ← conception, diagrammes UML, captures
└── src/
    ├── main.jsx               ← point d'entrée (HashRouter)
    ├── App.jsx                ← routes + état global des filtres
    ├── index.css              ← styles (responsive)
    ├── data/
    │   ├── bornes.js          ← 20 bornes (données de démonstration)
    │   ├── region.json        ← contours GeoJSON
    │   └── constantes.js
    ├── utils/
    │   ├── filtres.js         ← module de recherche : filter(), sort()
    │   ├── statistiques.js    ← module statistique : reduce()
    │   ├── format.js          ← affichage (TND, kW, durées)
    │   └── utils.test.js      ← tests unitaires
    ├── components/
    │   ├── CarteTunisie.jsx   ← module cartographique
    │   ├── Composants.jsx     ← CarteBorne, ListeBornes, graphiques…
    │   ├── BarreRecherche.jsx ← recherche + filtres
    │   └── Navigation.jsx     ← en-tête, nav mobile, pied de page
    └── pages/
        ├── Accueil.jsx
        ├── Carte.jsx
        ├── Bornes.jsx
        ├── DetailBorne.jsx
        └── Statistiques.jsx
```

# 8. Utilisation de map(), filter() et reduce()

| Méthode | Où ? | Exemple de code |
|---|---|---|
| `map()` | Liste des bornes | `bornes.map((b) => <CarteBorne key={b.id} borne={b} />)` |
| `map()` | Marqueurs de la carte | `bornes.map((b) => <Marker position={[b.latitude, b.longitude]} />)` |
| `map()` | Graphiques | `donnees.map((d) => <li>…barre de largeur d.valeur…</li>)` |
| `filter()` | Recherche | `bornes.filter((b) => normaliser(b.ville).includes(terme))` |
| `filter()` | Disponibilité | `bornes.filter((b) => b.statut === 'disponible')` |
| `filter()` | Puissance | `bornes.filter((b) => b.puissance >= puissanceMin)` |
| `reduce()` | Puissance totale | `bornes.reduce((total, b) => total + b.puissance, 0)` |
| `reduce()` | Bornes par ville | `bornes.reduce((acc, b) => { acc[b.ville] = (acc[b.ville] ?? 0) + 1; return acc; }, {})` |
| `reduce()` | Borne la plus puissante | `bornes.reduce((max, b) => (max && max.puissance >= b.puissance ? max : b), null)` |
| `reduce()` | Cadrage de la carte | `emprise(bornes)` : latitudes/longitudes min et max |

Les fonctions de `utils/` sont **pures** : elles ne modifient jamais le tableau d'origine (le tri se fait sur une copie `[...bornes].sort()`), ce qui les rend faciles à tester.

# 9. Interfaces réalisées

## 9.1 Module cartographique

![Carte interactive de la Tunisie](captures/carte.jpg)

![Sélection d'une borne : zoom et popup](captures/carte-popup.jpg)

## 9.2 Module des bornes et module de recherche

![Liste des bornes](captures/bornes.jpg)

![Recherche « sousse »](captures/recherche.jpg)

![Filtres : disponibles et puissance ≥ 50 kW](captures/filtres.jpg)

![Fiche technique et simulateur de recharge](captures/detail.jpg)

## 9.3 Module statistique

![Indicateurs calculés avec reduce()](captures/statistiques.jpg)

![Graphiques du réseau](captures/statistiques-graphiques.jpg)

## 9.4 Version mobile

![Accueil, carte et liste sur téléphone](captures/mobile.jpg)

# 10. Tests

Les fonctions des modules de recherche et de statistiques sont vérifiées par 8 tests unitaires (`npm test`) :

1. la recherche ignore la casse et les accents ;
2. la recherche porte aussi sur le nom de la borne ;
3. *disponibles + indisponibles = total* ;
4. le filtre de puissance minimale ;
5. `appliquerFiltres` ne modifie pas le tableau original ;
6. les indicateurs calculés avec `reduce()` sont cohérents (total, puissance, statuts, min/max) ;
7. `compterPar` regroupe toutes les bornes ;
8. l'estimation de recharge (40 kWh à 0,60 TND sur 50 kW → 24,00 TND en 48 min).

# 11. Perspectives

- Connecter l'application à une **API temps réel** (statut des bornes mis à jour automatiquement).
- **Géolocalisation** du conducteur et calcul de la borne la plus proche (formule de Haversine).
- **Planificateur d'itinéraire** avec arrêts de recharge selon l'autonomie du véhicule.
- **Comptes utilisateurs** : favoris, avis, historique des recharges, réservation d'un créneau.
- Back-office pour les opérateurs (ajout et mise à jour des bornes).

> **Remarque :** les bornes, opérateurs, tarifs et disponibilités utilisés sont des **données de démonstration** créées pour le projet ; seules les coordonnées des villes sont réelles.
