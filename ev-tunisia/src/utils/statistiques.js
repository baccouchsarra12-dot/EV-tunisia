/**
 * Module statistique — calcul automatique des indicateurs du réseau.
 * Chaque indicateur est obtenu avec la méthode reduce() à partir
 * du tableau des bornes : aucune valeur n'est saisie « en dur ».
 */
import { estDisponible } from './filtres.js';

const arrondir = (valeur, decimales = 2) => {
  const p = 10 ** decimales;
  return Math.round(valeur * p) / p;
};

/** Nombre total de bornes. */
export const nombreBornes = (bornes) => bornes.reduce((total) => total + 1, 0);

/** Somme des puissances (kW). */
export const puissanceTotale = (bornes) => bornes.reduce((total, b) => total + b.puissance, 0);

/** Puissance moyenne d'une borne (kW). */
export const puissanceMoyenne = (bornes) =>
  bornes.length ? arrondir(puissanceTotale(bornes) / bornes.length, 1) : 0;

/** Nombre de bornes disponibles. */
export const nombreDisponibles = (bornes) =>
  bornes.reduce((total, b) => (estDisponible(b) ? total + 1 : total), 0);

/** Taux de disponibilité du réseau (%). */
export const tauxDisponibilite = (bornes) =>
  bornes.length ? Math.round((nombreDisponibles(bornes) / bornes.length) * 100) : 0;

/** Prix moyen du kWh (TND). */
export const prixMoyen = (bornes) =>
  bornes.length ? arrondir(bornes.reduce((s, b) => s + b.prix, 0) / bornes.length) : 0;

/** Nombre total de points de charge et de points libres. */
export const pointsDeCharge = (bornes) =>
  bornes.reduce(
    (acc, b) => ({ total: acc.total + b.nombrePoints, libres: acc.libres + b.pointsLibres }),
    { total: 0, libres: 0 },
  );

/** Note moyenne des bornes. */
export const noteMoyenne = (bornes) =>
  bornes.length ? arrondir(bornes.reduce((s, b) => s + b.note, 0) / bornes.length, 1) : 0;

/** Borne la plus puissante. */
export const borneLaPlusPuissante = (bornes) =>
  bornes.reduce((max, b) => (max && max.puissance >= b.puissance ? max : b), null);

/** Borne la moins chère. */
export const borneLaMoinsChere = (bornes) =>
  bornes.reduce((min, b) => (min && min.prix <= b.prix ? min : b), null);

/** Borne la mieux notée. */
export const borneLaMieuxNotee = (bornes) =>
  bornes.reduce((best, b) => (best && best.note >= b.note ? best : b), null);

/**
 * Regroupe les bornes selon un champ et compte les occurrences.
 * Ex. : compterPar(bornes, 'ville') → { Tunis: 2, Sousse: 2, ... }
 */
export const compterPar = (bornes, champ) =>
  bornes.reduce((acc, b) => {
    acc[b[champ]] = (acc[b[champ]] ?? 0) + 1;
    return acc;
  }, {});

/** Puissance cumulée par ville (kW). */
export const puissanceParVille = (bornes) =>
  bornes.reduce((acc, b) => {
    acc[b.ville] = (acc[b.ville] ?? 0) + b.puissance;
    return acc;
  }, {});

/** Nombre de bornes équipées de chaque type de connecteur. */
export const repartitionConnecteurs = (bornes) =>
  bornes.reduce((acc, b) => {
    b.connecteurs.forEach((c) => {
      acc[c] = (acc[c] ?? 0) + 1;
    });
    return acc;
  }, {});

/** Répartition des bornes par statut. */
export const repartitionStatuts = (bornes) =>
  bornes.reduce(
    (acc, b) => {
      acc[b.statut] += 1;
      return acc;
    },
    { disponible: 0, occupee: 0, maintenance: 0 },
  );

/** Nombre de villes couvertes par le réseau. */
export const nombreVilles = (bornes) => Object.keys(compterPar(bornes, 'ville')).length;

/**
 * Transforme un objet { cle: valeur } en tableau trié décroissant,
 * pratique pour l'affichage des graphiques avec map().
 */
export const versClassement = (objet) =>
  Object.entries(objet)
    .map(([label, valeur]) => ({ label, valeur }))
    .sort((a, b) => b.valeur - a.valeur || a.label.localeCompare(b.label, 'fr'));

/**
 * Estimation d'une session de recharge.
 * @param {object} borne  borne choisie
 * @param {number} energie énergie à recharger (kWh)
 * @returns {{cout:number, dureeMinutes:number}}
 */
export const estimerRecharge = (borne, energie) => {
  const kwh = Math.max(0, Number(energie) || 0);
  return {
    cout: arrondir(kwh * borne.prix),
    dureeMinutes: Math.round((kwh / borne.puissance) * 60),
  };
};

/**
 * Emprise géographique d'un ensemble de bornes (pour cadrer la carte).
 * @returns {[[number, number], [number, number]] | null} [[latMin, lngMin], [latMax, lngMax]]
 */
export const emprise = (bornes) =>
  bornes.length
    ? bornes.reduce(
        ([[latMin, lngMin], [latMax, lngMax]], b) => [
          [Math.min(latMin, b.latitude), Math.min(lngMin, b.longitude)],
          [Math.max(latMax, b.latitude), Math.max(lngMax, b.longitude)],
        ],
        [
          [Infinity, Infinity],
          [-Infinity, -Infinity],
        ],
      )
    : null;

/**
 * Agrandit une emprise trop petite (ex. une seule borne) pour éviter un zoom extrême.
 * @param {number} min écart minimal en degrés
 */
export const elargirEmprise = (limites, min = 1.2) => {
  if (!limites) return null;
  const [[latMin, lngMin], [latMax, lngMax]] = limites;
  const lat = (latMin + latMax) / 2;
  const lng = (lngMin + lngMax) / 2;
  const dLat = Math.max(latMax - latMin, min) / 2;
  const dLng = Math.max(lngMax - lngMin, min) / 2;
  return [
    [lat - dLat, lng - dLng],
    [lat + dLat, lng + dLng],
  ];
};

/** Regroupe tous les indicateurs clés en un seul objet. */
export const calculerIndicateurs = (bornes) => ({
  total: nombreBornes(bornes),
  puissanceTotale: puissanceTotale(bornes),
  puissanceMoyenne: puissanceMoyenne(bornes),
  disponibles: nombreDisponibles(bornes),
  tauxDisponibilite: tauxDisponibilite(bornes),
  prixMoyen: prixMoyen(bornes),
  points: pointsDeCharge(bornes),
  noteMoyenne: noteMoyenne(bornes),
  villes: nombreVilles(bornes),
  plusPuissante: borneLaPlusPuissante(bornes),
  moinsChere: borneLaMoinsChere(bornes),
  mieuxNotee: borneLaMieuxNotee(bornes),
});
