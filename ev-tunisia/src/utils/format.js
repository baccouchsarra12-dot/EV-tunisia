/** Fonctions d'affichage (format français). */

const nf = (min, max) =>
  new Intl.NumberFormat('fr-FR', { minimumFractionDigits: min, maximumFractionDigits: max });

export const formatPrix = (valeur) => `${nf(2, 2).format(valeur)} TND`;
export const formatPuissance = (valeur) => `${nf(0, 1).format(valeur)} kW`;
export const formatNombre = (valeur, dec = 0) => nf(0, dec).format(valeur);

export const formatDuree = (minutes) => {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h} h ${String(m).padStart(2, '0')}` : `${h} h`;
};

/** Catégorie de recharge selon la puissance. */
export const categoriePuissance = (kw) => {
  if (kw >= 100) return 'Ultra-rapide';
  if (kw >= 50) return 'Rapide';
  return 'Normale';
};

/** Note sur 5 avec virgule décimale (ex. 4,6). */
export const formatNote = (note) => nf(1, 1).format(note);
