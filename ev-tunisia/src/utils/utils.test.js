// Tests unitaires des modules de recherche et de statistiques (node --test).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import bornes from '../data/bornes.js';
import { appliquerFiltres, rechercherBornes, filtrerParDisponibilite, filtrerParPuissance } from './filtres.js';
import {
  calculerIndicateurs,
  compterPar,
  repartitionStatuts,
  estimerRecharge,
} from './statistiques.js';

test('la recherche ignore la casse et les accents', () => {
  const r = rechercherBornes(bornes, 'gabes');
  assert.equal(r.length, 1);
  assert.equal(r[0].ville, 'Gabès');
  assert.ok(rechercherBornes(bornes, 'SOUSSE').length >= 2);
});

test('la recherche porte aussi sur le nom de la borne', () => {
  assert.deepEqual(rechercherBornes(bornes, 'lac 2').map((b) => b.id), [2]);
});

test('disponibles + indisponibles = total', () => {
  const d = filtrerParDisponibilite(bornes, 'disponibles').length;
  const i = filtrerParDisponibilite(bornes, 'indisponibles').length;
  assert.equal(d + i, bornes.length);
});

test('filtre de puissance minimale', () => {
  assert.ok(filtrerParPuissance(bornes, 100).every((b) => b.puissance >= 100));
});

test('appliquerFiltres ne modifie pas le tableau original', () => {
  const copie = JSON.stringify(bornes);
  appliquerFiltres(bornes, { tri: 'puissance', disponibilite: 'disponibles' });
  assert.equal(JSON.stringify(bornes), copie);
});

test('indicateurs calculés avec reduce()', () => {
  const k = calculerIndicateurs(bornes);
  assert.equal(k.total, bornes.length);
  assert.equal(k.puissanceTotale, bornes.map((b) => b.puissance).reduce((a, b) => a + b));
  const statuts = repartitionStatuts(bornes);
  assert.equal(statuts.disponible + statuts.occupee + statuts.maintenance, bornes.length);
  assert.equal(k.disponibles, statuts.disponible);
  assert.equal(k.plusPuissante.puissance, Math.max(...bornes.map((b) => b.puissance)));
  assert.equal(k.moinsChere.prix, Math.min(...bornes.map((b) => b.prix)));
});

test('compterPar regroupe correctement', () => {
  const parVille = compterPar(bornes, 'ville');
  assert.equal(Object.values(parVille).reduce((a, b) => a + b, 0), bornes.length);
});

test('estimation de recharge', () => {
  const borne = { prix: 0.6, puissance: 50 };
  assert.deepEqual(estimerRecharge(borne, 40), { cout: 24, dureeMinutes: 48 });
});
