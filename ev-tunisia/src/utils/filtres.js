/**
 * Module de recherche — fonctions de filtrage des bornes.
 * Toutes les fonctions sont pures : elles ne modifient jamais le tableau
 * d'origine et retournent un nouveau tableau grâce à filter().
 */

/** Libellés lisibles des statuts. */
export const LIBELLES_STATUT = {
  disponible: 'Disponible',
  occupee: 'Occupée',
  maintenance: 'En maintenance',
};

/** Valeurs par défaut des filtres de l'application. */
export const FILTRES_PAR_DEFAUT = {
  recherche: '',
  disponibilite: 'toutes', // 'toutes' | 'disponibles' | 'indisponibles'
  puissanceMin: 0, // 0 | 22 | 50 | 100
  connecteur: 'tous', // 'tous' | 'Type 2' | 'CCS Combo 2' | 'CHAdeMO'
  tri: 'nom', // 'nom' | 'puissance' | 'prix' | 'note'
};

/** Une borne est « disponible » si son statut l'indique. */
export const estDisponible = (borne) => borne.statut === 'disponible';

/**
 * Normalise une chaîne : minuscules + suppression des accents.
 * « Gabès » et « gabes » sont ainsi considérés comme identiques.
 */
export const normaliser = (texte) =>
  texte
    .toString()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim();

/** Recherche par nom, ville ou gouvernorat. */
export const rechercherBornes = (bornes, terme) => {
  const t = normaliser(terme);
  if (!t) return bornes;
  return bornes.filter(
    (b) =>
      normaliser(b.nom).includes(t) ||
      normaliser(b.ville).includes(t) ||
      normaliser(b.gouvernorat).includes(t),
  );
};

/** Filtre selon la disponibilité. */
export const filtrerParDisponibilite = (bornes, disponibilite) => {
  if (disponibilite === 'disponibles') return bornes.filter(estDisponible);
  if (disponibilite === 'indisponibles') return bornes.filter((b) => !estDisponible(b));
  return bornes;
};

/** Filtre selon une puissance minimale (kW). */
export const filtrerParPuissance = (bornes, puissanceMin) =>
  bornes.filter((b) => b.puissance >= Number(puissanceMin));

/** Filtre selon un type de connecteur. */
export const filtrerParConnecteur = (bornes, connecteur) =>
  connecteur === 'tous' ? bornes : bornes.filter((b) => b.connecteurs.includes(connecteur));

/** Fonctions de comparaison utilisées pour le tri. */
const COMPARATEURS = {
  nom: (a, b) => a.nom.localeCompare(b.nom, 'fr'),
  puissance: (a, b) => b.puissance - a.puissance,
  prix: (a, b) => a.prix - b.prix,
  note: (a, b) => b.note - a.note,
};

/** Trie une copie du tableau (on ne modifie pas l'original). */
export const trierBornes = (bornes, critere) =>
  [...bornes].sort(COMPARATEURS[critere] ?? COMPARATEURS.nom);

/**
 * Applique toute la chaîne de filtres :
 * recherche → disponibilité → puissance → connecteur → tri.
 */
export const appliquerFiltres = (bornes, filtres) => {
  const f = { ...FILTRES_PAR_DEFAUT, ...filtres };
  let resultat = rechercherBornes(bornes, f.recherche);
  resultat = filtrerParDisponibilite(resultat, f.disponibilite);
  resultat = filtrerParPuissance(resultat, f.puissanceMin);
  resultat = filtrerParConnecteur(resultat, f.connecteur);
  return trierBornes(resultat, f.tri);
};

/** Liste des valeurs uniques d'un champ (ex. toutes les villes). */
export const valeursUniques = (bornes, champ) =>
  [...new Set(bornes.flatMap((b) => b[champ]))].sort((a, b) => a.localeCompare(b, 'fr'));
