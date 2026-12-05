import { List } from 'lucide-react';
import { EntetePage, ListeBornes } from '../components/Composants.jsx';
import { BarreRecherche, BarreFiltres } from '../components/BarreRecherche.jsx';

/** Module des bornes + module de recherche. */
export default function Bornes({ bornesFiltrees, total, filtres, onFiltre, onReinitialiser, compteurs }) {
  return (
    <div className="conteneur page">
      <EntetePage icone={List} surtitre="Module des bornes" titre="Liste des bornes de recharge">
        Recherchez une borne par son nom ou sa ville, puis filtrez selon la disponibilité, la puissance ou le type
        de connecteur.
      </EntetePage>

      <div className="barre-outils">
        <BarreRecherche valeur={filtres.recherche} onChange={(v) => onFiltre('recherche', v)} />
        <BarreFiltres filtres={filtres} onChange={onFiltre} onReinitialiser={onReinitialiser} compteurs={compteurs} />
      </div>

      <p className="resultats" aria-live="polite">
        <b>{bornesFiltrees.length}</b> résultat{bornesFiltrees.length > 1 ? 's' : ''} sur {total} bornes
        {filtres.recherche && (
          <>
            {' '}
            pour « <b>{filtres.recherche}</b> »
          </>
        )}
      </p>

      <ListeBornes bornes={bornesFiltrees} onReinitialiser={onReinitialiser} />
    </div>
  );
}
