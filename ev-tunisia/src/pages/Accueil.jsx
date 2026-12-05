import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Zap, Gauge, CheckCircle2, Coins, MapPin, List, BarChart3, Search, ArrowRight, Leaf } from 'lucide-react';
import CarteTunisie, { EMPRISE_TUNISIE } from '../components/CarteTunisie.jsx';
import { CarteIndicateur, ListeBornes } from '../components/Composants.jsx';
import { BarreRecherche } from '../components/BarreRecherche.jsx';
import { calculerIndicateurs } from '../utils/statistiques.js';
import { estDisponible } from '../utils/filtres.js';
import { formatNombre, formatPrix } from '../utils/format.js';

const MODULES = [
  {
    to: '/carte',
    icone: MapPin,
    titre: 'Module cartographique',
    texte: 'Localisation des bornes sur la carte interactive de la Tunisie.',
  },
  { to: '/bornes', icone: List, titre: 'Module des bornes', texte: 'Consultation de la liste et des fiches techniques.' },
  {
    to: '/statistiques',
    icone: BarChart3,
    titre: 'Module statistique',
    texte: 'Calcul automatique des indicateurs avec reduce().',
  },
  { to: '/bornes', icone: Search, titre: 'Module de recherche', texte: 'Recherche par nom ou ville et filtrage des bornes.' },
];

export default function Accueil({ bornes, onRecherche }) {
  const navigate = useNavigate();
  const [terme, setTerme] = useState('');
  const kpi = useMemo(() => calculerIndicateurs(bornes), [bornes]);

  // Les 3 bornes disponibles les plus puissantes : filter() + sort() + slice()
  const enVedette = useMemo(
    () =>
      bornes
        .filter(estDisponible)
        .sort((a, b) => b.puissance - a.puissance)
        .slice(0, 3),
    [bornes],
  );

  const lancerRecherche = (e) => {
    e.preventDefault();
    onRecherche(terme);
    navigate('/bornes');
  };

  return (
    <div className="accueil">
      <section className="hero">
        <div className="conteneur hero__grille">
          <div className="hero__texte">
            <span className="pastille">
              <Leaf size={14} /> Votre compagnon mobilité électrique
            </span>
            <h1>
              Trouvez facilement les bornes de recharge pour voitures électriques <em>en Tunisie !</em>
            </h1>
            <p>
              EV Tunisia centralise les bornes de recharge du pays : localisez-les sur la carte, vérifiez leur
              disponibilité et consultez leurs caractéristiques techniques avant de prendre la route.
            </p>
            <form className="hero__recherche" onSubmit={lancerRecherche}>
              <BarreRecherche valeur={terme} onChange={setTerme} placeholder="Ex. : Sousse, Sfax, Lac 2…" />
              <button type="submit" className="bouton">
                Rechercher
              </button>
            </form>
            <div className="hero__actions">
              <Link to="/carte" className="bouton bouton--clair">
                <MapPin size={16} /> Voir la carte
              </Link>
              <Link to="/statistiques" className="lien-fleche">
                Statistiques du réseau <ArrowRight size={16} />
              </Link>
            </div>
          </div>
          <div className="hero__carte">
            <CarteTunisie bornes={bornes} compacte limites={EMPRISE_TUNISIE} hauteur="100%" />
          </div>
        </div>
      </section>

      <section className="conteneur kpis kpis--accueil">
        <CarteIndicateur icone={Zap} valeur={kpi.total} libelle="Bornes en Tunisie" />
        <CarteIndicateur icone={Gauge} valeur={formatNombre(kpi.puissanceTotale)} unite="kW" libelle="Puissance totale" />
        <CarteIndicateur icone={CheckCircle2} valeur={kpi.disponibles} libelle="Bornes disponibles" />
        <CarteIndicateur icone={Coins} valeur={formatPrix(kpi.prixMoyen)} libelle="Prix moyen par kWh" />
      </section>

      <section className="conteneur section">
        <div className="section__entete">
          <h2>Architecture fonctionnelle</h2>
          <p>L'application EV Tunisia comporte quatre modules principaux.</p>
        </div>
        <div className="modules">
          {MODULES.map(({ to, icone: Icone, titre, texte }) => (
            <Link key={titre} to={to} className="module">
              <span className="module__icone">
                <Icone size={20} />
              </span>
              <h3>{titre}</h3>
              <p>{texte}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="conteneur section">
        <div className="section__entete section__entete--ligne">
          <div>
            <h2>Disponibles maintenant</h2>
            <p>Les bornes libres les plus puissantes du réseau.</p>
          </div>
          <Link to="/bornes" className="lien-fleche">
            Toutes les bornes <ArrowRight size={16} />
          </Link>
        </div>
        <ListeBornes bornes={enVedette} />
      </section>
    </div>
  );
}
