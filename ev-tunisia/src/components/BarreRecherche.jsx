import { Search, X, RotateCcw } from 'lucide-react';
import { CONNECTEURS } from '../data/constantes.js';

/** Champ de recherche par nom ou ville. */
export function BarreRecherche({ valeur, onChange, placeholder = 'Rechercher une borne, une ville…' }) {
  return (
    <div className="recherche">
      <Search size={18} className="recherche__icone" />
      <input
        type="search"
        value={valeur}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label="Rechercher une borne par nom ou ville"
      />
      {valeur && (
        <button type="button" className="recherche__effacer" onClick={() => onChange('')} aria-label="Effacer">
          <X size={16} />
        </button>
      )}
    </div>
  );
}

/**
 * Barre de filtres : disponibilité, puissance, connecteur et tri.
 * @param {object}   filtres     état courant des filtres
 * @param {function} onChange    (cle, valeur) => void
 * @param {object}   compteurs   { toutes, disponibles, indisponibles }
 */
export function BarreFiltres({ filtres, onChange, onReinitialiser, compteurs, compacte = false }) {
  const onglets = [
    { valeur: 'toutes', label: 'Toutes', nb: compteurs?.toutes },
    { valeur: 'disponibles', label: 'Disponibles', nb: compteurs?.disponibles },
    { valeur: 'indisponibles', label: 'Indisponibles', nb: compteurs?.indisponibles },
  ];

  return (
    <div className={`filtres${compacte ? ' filtres--compacte' : ''}`}>
      <div className="onglets" role="tablist" aria-label="Disponibilité">
        {onglets.map((o) => (
          <button
            key={o.valeur}
            type="button"
            role="tab"
            aria-selected={filtres.disponibilite === o.valeur}
            className={filtres.disponibilite === o.valeur ? 'actif' : ''}
            onClick={() => onChange('disponibilite', o.valeur)}
          >
            {o.label}
            {o.nb !== undefined && <span className="onglets__nb">{o.nb}</span>}
          </button>
        ))}
      </div>

      <div className="selecteurs">
        <label>
          <span>Puissance</span>
          <select value={filtres.puissanceMin} onChange={(e) => onChange('puissanceMin', Number(e.target.value))}>
            <option value={0}>Toutes</option>
            <option value={22}>≥ 22 kW</option>
            <option value={50}>≥ 50 kW</option>
            <option value={100}>≥ 100 kW</option>
          </select>
        </label>
        <label>
          <span>Connecteur</span>
          <select value={filtres.connecteur} onChange={(e) => onChange('connecteur', e.target.value)}>
            <option value="tous">Tous</option>
            {CONNECTEURS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        {!compacte && (
          <label>
            <span>Trier par</span>
            <select value={filtres.tri} onChange={(e) => onChange('tri', e.target.value)}>
              <option value="nom">Nom (A → Z)</option>
              <option value="puissance">Puissance (↓)</option>
              <option value="prix">Prix (↑)</option>
              <option value="note">Note (↓)</option>
            </select>
          </label>
        )}
        <button type="button" className="bouton bouton--fantome" onClick={onReinitialiser} title="Réinitialiser">
          <RotateCcw size={16} />
          {!compacte && ' Réinitialiser'}
        </button>
      </div>
    </div>
  );
}
