import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  Zap,
  Plug,
  Coins,
  Clock,
  Building2,
  Star,
  CalendarDays,
  Gauge,
  Activity,
  Calculator,
  Timer,
} from 'lucide-react';
import CarteTunisie from '../components/CarteTunisie.jsx';
import { BadgeStatut } from '../components/Composants.jsx';
import { estimerRecharge, prixMoyen, puissanceMoyenne } from '../utils/statistiques.js';
import { formatPrix, formatPuissance, formatDuree, formatNote, categoriePuissance } from '../utils/format.js';

/** Fiche technique d'une borne + simulateur de recharge. */
export default function DetailBorne({ bornes }) {
  const { id } = useParams();
  const [energie, setEnergie] = useState(40);

  const index = bornes.findIndex((b) => b.id === Number(id));
  const borne = bornes[index];

  const moyennes = useMemo(() => ({ prix: prixMoyen(bornes), puissance: puissanceMoyenne(bornes) }), [bornes]);

  if (!borne) {
    return (
      <div className="conteneur page vide">
        <h1>Borne introuvable</h1>
        <Link to="/bornes" className="bouton">
          Retour à la liste
        </Link>
      </div>
    );
  }

  const precedente = bornes[(index - 1 + bornes.length) % bornes.length];
  const suivante = bornes[(index + 1) % bornes.length];
  const { cout, dureeMinutes } = estimerRecharge(borne, energie);
  const ecartPrix = Math.round(((borne.prix - moyennes.prix) / moyennes.prix) * 100);
  const ratioPuissance = (borne.puissance / moyennes.puissance).toFixed(1);

  const caracteristiques = [
    { icone: Zap, label: 'Puissance maximale', valeur: formatPuissance(borne.puissance) },
    { icone: Activity, label: 'Type de courant', valeur: borne.typeCourant === 'DC' ? 'Continu (DC)' : 'Alternatif (AC)' },
    { icone: Gauge, label: 'Catégorie de recharge', valeur: categoriePuissance(borne.puissance) },
    { icone: Plug, label: 'Connecteurs', valeur: borne.connecteurs.join(', ') },
    { icone: MapPin, label: 'Points de charge', valeur: `${borne.pointsLibres} libre(s) sur ${borne.nombrePoints}` },
    { icone: Coins, label: 'Tarif', valeur: `${formatPrix(borne.prix)} / kWh` },
    { icone: Building2, label: 'Opérateur', valeur: borne.operateur },
    { icone: Clock, label: 'Horaires', valeur: borne.horaires },
    { icone: CalendarDays, label: 'Mise en service', valeur: borne.miseEnService },
    { icone: Star, label: 'Note des utilisateurs', valeur: `${formatNote(borne.note)} / 5` },
  ];

  return (
    <div className="conteneur page detail">
      <div className="detail__nav">
        <Link to="/bornes" className="lien-retour">
          <ChevronLeft size={16} /> Retour à la liste
        </Link>
        <div>
          <Link to={`/bornes/${precedente.id}`} className="bouton bouton--fantome" aria-label="Borne précédente">
            <ChevronLeft size={16} />
          </Link>
          <Link to={`/bornes/${suivante.id}`} className="bouton bouton--fantome" aria-label="Borne suivante">
            <ChevronRight size={16} />
          </Link>
        </div>
      </div>

      <header className="detail__entete">
        <span className={`detail__icone borne__icone--${borne.statut}`}>
          <Zap size={26} />
        </span>
        <div>
          <h1>{borne.nom}</h1>
          <p>
            <MapPin size={15} /> {borne.adresse} — {borne.gouvernorat}
          </p>
        </div>
        <BadgeStatut statut={borne.statut} />
      </header>

      <div className="detail__grille">
        <section className="panneau">
          <h2>Caractéristiques techniques</h2>
          <dl className="caracteristiques">
            {caracteristiques.map(({ icone: Icone, label, valeur }) => (
              <div key={label}>
                <dt>
                  <Icone size={16} /> {label}
                </dt>
                <dd>{valeur}</dd>
              </div>
            ))}
          </dl>
          <h3>Services sur place</h3>
          <ul className="puces">
            {borne.services.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </section>

        <div className="detail__colonne">
          <section className="panneau panneau--carte">
            <CarteTunisie
              bornes={[borne]}
              selectionId={borne.id}
              centre={[borne.latitude, borne.longitude]}
              zoom={8}
              zoomSelection={8}
              compacte
              hauteur="240px"
            />
          </section>

          <section className="panneau simulateur">
            <h2>
              <Calculator size={18} /> Simulateur de recharge
            </h2>
            <label htmlFor="energie">
              Énergie à recharger : <b>{energie} kWh</b>
            </label>
            <input
              id="energie"
              type="range"
              min="5"
              max="100"
              step="5"
              value={energie}
              onChange={(e) => setEnergie(Number(e.target.value))}
            />
            <div className="simulateur__resultats">
              <div>
                <Coins size={18} />
                <span>Coût estimé</span>
                <b>{formatPrix(cout)}</b>
              </div>
              <div>
                <Timer size={18} />
                <span>Durée estimée</span>
                <b>{formatDuree(dureeMinutes)}</b>
              </div>
            </div>
            <ul className="comparaison">
              <li>
                Tarif <b>{Math.abs(ecartPrix)} %</b> {ecartPrix <= 0 ? 'sous' : 'au-dessus de'} la moyenne du réseau (
                {formatPrix(moyennes.prix)})
              </li>
              <li>
                Puissance égale à <b>{ratioPuissance.replace('.', ',')}×</b> la moyenne du réseau (
                {formatPuissance(moyennes.puissance)})
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
