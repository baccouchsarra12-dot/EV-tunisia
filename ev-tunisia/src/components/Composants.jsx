/**
 * Petits composants d'interface réutilisables.
 */
import { Link } from 'react-router-dom';
import { MapPin, Zap, Coins, Plug, Star, ChevronRight, SearchX } from 'lucide-react';
import { LIBELLES_STATUT } from '../utils/filtres.js';
import { formatPrix, formatPuissance, formatNote, categoriePuissance } from '../utils/format.js';

/** Badge coloré indiquant le statut d'une borne. */
export function BadgeStatut({ statut }) {
  return <span className={`badge badge--${statut}`}>{LIBELLES_STATUT[statut]}</span>;
}

/** Carte d'indicateur (KPI). */
export function CarteIndicateur({ icone: Icone, valeur, unite, libelle, ton = 'vert' }) {
  return (
    <div className={`kpi kpi--${ton}`}>
      <span className="kpi__icone">
        <Icone size={20} strokeWidth={2.2} />
      </span>
      <div>
        <p className="kpi__valeur">
          {valeur}
          {unite && <small> {unite}</small>}
        </p>
        <p className="kpi__libelle">{libelle}</p>
      </div>
    </div>
  );
}

/** Carte de présentation d'une borne (utilisée dans la liste). */
export function CarteBorne({ borne, active = false, onSelect, compacte = false }) {
  const contenu = (
    <>
      <div className="borne__entete">
        <span className={`borne__icone borne__icone--${borne.statut}`}>
          <Zap size={18} />
        </span>
        <div className="borne__titre">
          <h3>{borne.nom}</h3>
          <p>
            <MapPin size={14} /> {borne.ville}
          </p>
        </div>
        <BadgeStatut statut={borne.statut} />
      </div>
      <div className="borne__infos">
        <span title="Puissance maximale">
          <Zap size={14} /> {formatPuissance(borne.puissance)}
        </span>
        <span title="Tarif">
          <Coins size={14} /> {formatPrix(borne.prix)}/kWh
        </span>
        {!compacte && (
          <span title="Note des utilisateurs">
            <Star size={14} /> {formatNote(borne.note)}
          </span>
        )}
      </div>
      {!compacte && (
        <div className="borne__pied">
          <span className="borne__connecteurs">
            <Plug size={14} /> {borne.connecteurs.join(' · ')}
          </span>
          <span className="borne__categorie">{categoriePuissance(borne.puissance)}</span>
        </div>
      )}
    </>
  );

  if (onSelect) {
    return (
      <button
        type="button"
        className={`borne borne--bouton${active ? ' borne--active' : ''}${compacte ? ' borne--compacte' : ''}`}
        onClick={() => onSelect(borne.id)}
      >
        {contenu}
      </button>
    );
  }

  return (
    <Link to={`/bornes/${borne.id}`} className={`borne${compacte ? ' borne--compacte' : ''}`}>
      {contenu}
      <span className="borne__voir">
        Fiche technique <ChevronRight size={16} />
      </span>
    </Link>
  );
}

/** Liste de bornes générée avec map(). */
export function ListeBornes({ bornes, selectionId, onSelect, compacte = false, onReinitialiser }) {
  if (bornes.length === 0) {
    return (
      <div className="vide">
        <SearchX size={36} />
        <p>Aucune borne ne correspond à vos critères.</p>
        {onReinitialiser && (
          <button type="button" className="bouton bouton--secondaire" onClick={onReinitialiser}>
            Réinitialiser les filtres
          </button>
        )}
      </div>
    );
  }
  return (
    <div className={compacte ? 'liste liste--compacte' : 'liste'}>
      {bornes.map((borne) => (
        <CarteBorne
          key={borne.id}
          borne={borne}
          active={borne.id === selectionId}
          onSelect={onSelect}
          compacte={compacte}
        />
      ))}
    </div>
  );
}

/** Graphique en barres horizontales (données : [{label, valeur}]). */
export function GraphiqueBarres({ donnees, unite = '', format = (v) => v }) {
  const max = donnees.reduce((m, d) => Math.max(m, d.valeur), 0) || 1;
  return (
    <ul className="barres">
      {donnees.map((d) => (
        <li key={d.label}>
          <span className="barres__label">{d.label}</span>
          <span className="barres__piste">
            <span className="barres__barre" style={{ width: `${(d.valeur / max) * 100}%` }} />
          </span>
          <span className="barres__valeur">
            {format(d.valeur)}
            {unite && ` ${unite}`}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Graphique en anneau (SVG) — segments : [{label, valeur, couleur}]. */
export function GraphiqueAnneau({ segments, centre, sousTitre }) {
  const total = segments.reduce((s, seg) => s + seg.valeur, 0) || 1;
  const rayon = 52;
  const circonference = 2 * Math.PI * rayon;

  // On calcule le décalage de chaque segment avec reduce().
  const arcs = segments.reduce(
    (acc, seg) => {
      const longueur = (seg.valeur / total) * circonference;
      acc.liste.push({ ...seg, longueur, decalage: acc.position });
      acc.position += longueur;
      return acc;
    },
    { liste: [], position: 0 },
  ).liste;

  return (
    <div className="anneau">
      <svg viewBox="0 0 140 140" role="img" aria-label={sousTitre}>
        <circle cx="70" cy="70" r={rayon} fill="none" stroke="var(--piste)" strokeWidth="16" />
        {arcs.map((a) => (
          <circle
            key={a.label}
            cx="70"
            cy="70"
            r={rayon}
            fill="none"
            stroke={a.couleur}
            strokeWidth="16"
            strokeDasharray={`${Math.max(a.longueur - 2, 0)} ${circonference}`}
            strokeDashoffset={-a.decalage}
            transform="rotate(-90 70 70)"
          />
        ))}
        <text x="70" y="68" textAnchor="middle" className="anneau__centre">
          {centre}
        </text>
        <text x="70" y="86" textAnchor="middle" className="anneau__sous">
          {sousTitre}
        </text>
      </svg>
      <ul className="anneau__legende">
        {segments.map((s) => (
          <li key={s.label}>
            <i style={{ background: s.couleur }} />
            {s.label}
            <b>{s.valeur}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** En-tête de page. */
export function EntetePage({ icone: Icone, surtitre, titre, children }) {
  return (
    <header className="entete-page">
      <span className="entete-page__surtitre">
        {Icone && <Icone size={16} />} {surtitre}
      </span>
      <h1>{titre}</h1>
      {children && <p>{children}</p>}
    </header>
  );
}
