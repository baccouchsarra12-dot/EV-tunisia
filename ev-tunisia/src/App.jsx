import { useCallback, useEffect, useMemo, useState } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import bornes from './data/bornes.js';
import { EnTete, NavigationMobile, PiedDePage } from './components/Navigation.jsx';
import Accueil from './pages/Accueil.jsx';
import Carte from './pages/Carte.jsx';
import Bornes from './pages/Bornes.jsx';
import DetailBorne from './pages/DetailBorne.jsx';
import Statistiques from './pages/Statistiques.jsx';
import { FILTRES_PAR_DEFAUT, appliquerFiltres, filtrerParDisponibilite, rechercherBornes } from './utils/filtres.js';

/** Remonte en haut de la page à chaque changement de route. */
function RemonterEnHaut() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  // État global des filtres, partagé entre la carte et la liste.
  const [filtres, setFiltres] = useState(FILTRES_PAR_DEFAUT);

  const majFiltre = useCallback((cle, valeur) => setFiltres((prec) => ({ ...prec, [cle]: valeur })), []);
  const reinitialiser = useCallback(() => setFiltres(FILTRES_PAR_DEFAUT), []);

  // Bornes affichées = données filtrées (filter) puis triées.
  const bornesFiltrees = useMemo(() => appliquerFiltres(bornes, filtres), [filtres]);

  // Compteurs des onglets « Toutes / Disponibles / Indisponibles »
  // (calculés sur le résultat de la recherche textuelle).
  const compteurs = useMemo(() => {
    const trouvees = rechercherBornes(bornes, filtres.recherche);
    return {
      toutes: trouvees.length,
      disponibles: filtrerParDisponibilite(trouvees, 'disponibles').length,
      indisponibles: filtrerParDisponibilite(trouvees, 'indisponibles').length,
    };
  }, [filtres.recherche]);

  const proprietesListe = {
    bornesFiltrees,
    filtres,
    onFiltre: majFiltre,
    onReinitialiser: reinitialiser,
    compteurs,
  };

  return (
    <div className="app">
      <RemonterEnHaut />
      <EnTete />
      <main>
        <Routes>
          <Route path="/" element={<Accueil bornes={bornes} onRecherche={(t) => majFiltre('recherche', t)} />} />
          <Route path="/carte" element={<Carte {...proprietesListe} />} />
          <Route path="/bornes" element={<Bornes {...proprietesListe} total={bornes.length} />} />
          <Route path="/bornes/:id" element={<DetailBorne bornes={bornes} />} />
          <Route path="/statistiques" element={<Statistiques bornes={bornes} />} />
          <Route
            path="*"
            element={
              <div className="conteneur page vide">
                <h1>Page introuvable</h1>
                <Link to="/" className="bouton">
                  Retour à l'accueil
                </Link>
              </div>
            }
          />
        </Routes>
      </main>
      <PiedDePage />
      <NavigationMobile />
    </div>
  );
}
