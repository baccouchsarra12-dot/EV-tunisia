import { useMemo, useState } from 'react';
import { Map } from 'lucide-react';
import CarteTunisie, { EMPRISE_TUNISIE } from '../components/CarteTunisie.jsx';
import { emprise, elargirEmprise } from '../utils/statistiques.js';
import { ListeBornes } from '../components/Composants.jsx';
import { BarreRecherche, BarreFiltres } from '../components/BarreRecherche.jsx';

/** Module cartographique : carte + liste synchronisées. */
export default function Carte({ bornesFiltrees, filtres, onFiltre, onReinitialiser, compteurs }) {
  const [selectionId, setSelectionId] = useState(null);
  // Cadrage initial : emprise des bornes affichées (calculée avec reduce()).
  const cadrage = useMemo(() => elargirEmprise(emprise(bornesFiltrees)) ?? EMPRISE_TUNISIE, []);

  return (
    <div className="page-carte">
      <aside className="page-carte__panneau">
        <div className="page-carte__entete">
          <h1>
            <Map size={20} /> Carte des bornes
          </h1>
          <p>
            <b>{bornesFiltrees.length}</b> borne{bornesFiltrees.length > 1 ? 's' : ''} affichée
            {bornesFiltrees.length > 1 ? 's' : ''}
          </p>
        </div>
        <BarreRecherche valeur={filtres.recherche} onChange={(v) => onFiltre('recherche', v)} />
        <BarreFiltres
          filtres={filtres}
          onChange={onFiltre}
          onReinitialiser={onReinitialiser}
          compteurs={compteurs}
          compacte
        />
        <ListeBornes
          bornes={bornesFiltrees}
          selectionId={selectionId}
          onSelect={setSelectionId}
          onReinitialiser={onReinitialiser}
          compacte
        />
      </aside>
      <section className="page-carte__carte">
        <CarteTunisie
          bornes={bornesFiltrees}
          selectionId={selectionId}
          onSelect={setSelectionId}
          limites={cadrage}
          suivreFiltres
        />
      </section>
    </div>
  );
}
