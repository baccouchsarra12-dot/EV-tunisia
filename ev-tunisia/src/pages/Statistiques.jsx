import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Zap,
  Gauge,
  CheckCircle2,
  Coins,
  PlugZap,
  MapPinned,
  Star,
  Percent,
  Trophy,
  BadgeDollarSign,
  ThumbsUp,
} from 'lucide-react';
import { CarteIndicateur, EntetePage, GraphiqueAnneau, GraphiqueBarres } from '../components/Composants.jsx';
import {
  calculerIndicateurs,
  compterPar,
  puissanceParVille,
  repartitionConnecteurs,
  repartitionStatuts,
  versClassement,
} from '../utils/statistiques.js';
import { COULEURS_STATUT } from '../data/constantes.js';
import { LIBELLES_STATUT } from '../utils/filtres.js';
import { formatNombre, formatNote, formatPrix, formatPuissance } from '../utils/format.js';

/** Module statistique : indicateurs calculés automatiquement avec reduce(). */
export default function Statistiques({ bornes }) {
  const kpi = useMemo(() => calculerIndicateurs(bornes), [bornes]);
  const parVille = useMemo(() => versClassement(compterPar(bornes, 'ville')), [bornes]);
  const puissanceVille = useMemo(() => versClassement(puissanceParVille(bornes)).slice(0, 8), [bornes]);
  const connecteurs = useMemo(() => versClassement(repartitionConnecteurs(bornes)), [bornes]);
  const courant = useMemo(() => compterPar(bornes, 'typeCourant'), [bornes]);
  const statuts = useMemo(() => repartitionStatuts(bornes), [bornes]);

  const segmentsStatut = Object.entries(statuts).map(([statut, valeur]) => ({
    label: LIBELLES_STATUT[statut],
    valeur,
    couleur: COULEURS_STATUT[statut],
  }));

  const podium = [
    { icone: Trophy, titre: 'La plus puissante', borne: kpi.plusPuissante, valeur: formatPuissance(kpi.plusPuissante.puissance) },
    { icone: BadgeDollarSign, titre: 'La moins chère', borne: kpi.moinsChere, valeur: `${formatPrix(kpi.moinsChere.prix)}/kWh` },
    { icone: ThumbsUp, titre: 'La mieux notée', borne: kpi.mieuxNotee, valeur: `${formatNote(kpi.mieuxNotee.note)} / 5` },
  ];

  return (
    <div className="conteneur page">
      <EntetePage icone={BarChart3} surtitre="Module statistique" titre="Statistiques du réseau de recharge">
        Tous les indicateurs ci-dessous sont recalculés automatiquement à partir des données des bornes grâce à la
        méthode <code>reduce()</code>.
      </EntetePage>

      <section className="kpis">
        <CarteIndicateur icone={Zap} valeur={kpi.total} libelle="Bornes au total" />
        <CarteIndicateur icone={Gauge} valeur={formatNombre(kpi.puissanceTotale)} unite="kW" libelle="Puissance installée" />
        <CarteIndicateur icone={CheckCircle2} valeur={kpi.disponibles} libelle="Bornes disponibles" />
        <CarteIndicateur icone={Percent} valeur={`${kpi.tauxDisponibilite} %`} libelle="Taux de disponibilité" />
        <CarteIndicateur icone={Coins} valeur={formatPrix(kpi.prixMoyen)} libelle="Prix moyen du kWh" ton="ambre" />
        <CarteIndicateur
          icone={PlugZap}
          valeur={`${kpi.points.libres}/${kpi.points.total}`}
          libelle="Points de charge libres"
          ton="ambre"
        />
        <CarteIndicateur icone={MapPinned} valeur={kpi.villes} libelle="Villes couvertes" ton="ambre" />
        <CarteIndicateur icone={Star} valeur={formatNote(kpi.noteMoyenne)} unite="/ 5" libelle="Note moyenne" ton="ambre" />
      </section>

      <div className="stats-grille">
        <section className="panneau">
          <h2>Disponibilité des bornes</h2>
          <GraphiqueAnneau segments={segmentsStatut} centre={`${kpi.tauxDisponibilite}%`} sousTitre="disponibles" />
        </section>

        <section className="panneau">
          <h2>Bornes par ville (top 8)</h2>
          <GraphiqueBarres donnees={parVille.slice(0, 8)} />
        </section>

        <section className="panneau">
          <h2>Puissance installée par ville (top 8)</h2>
          <GraphiqueBarres donnees={puissanceVille} unite="kW" />
        </section>

        <section className="panneau">
          <h2>Connecteurs disponibles</h2>
          <GraphiqueBarres donnees={connecteurs} unite="bornes" />
          <h3 className="panneau__sous-titre">Type de courant</h3>
          <div className="courant">
            <div>
              <b>{courant.AC || 0}</b>
              <span>AC · recharge normale</span>
            </div>
            <div>
              <b>{courant.DC || 0}</b>
              <span>DC · recharge rapide</span>
            </div>
          </div>
        </section>
      </div>

      <section className="section">
        <div className="section__entete">
          <h2>Bornes remarquables</h2>
          <p>Obtenues en parcourant le tableau avec reduce() pour garder le maximum ou le minimum.</p>
        </div>
        <div className="podium">
          {podium.map(({ icone: Icone, titre, borne, valeur }) => (
            <Link key={titre} to={`/bornes/${borne.id}`} className="podium__carte">
              <span className="module__icone">
                <Icone size={20} />
              </span>
              <span className="podium__titre">{titre}</span>
              <strong>{borne.nom}</strong>
              <span className="podium__ville">{borne.ville}</span>
              <span className="podium__valeur">{valeur}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <details className="code">
          <summary>Comment ces indicateurs sont-ils calculés ?</summary>
          <pre>
            <code>{`// Puissance totale du réseau
const puissanceTotale = bornes.reduce((total, b) => total + b.puissance, 0);

// Nombre de bornes disponibles
const disponibles = bornes.reduce((n, b) => (b.statut === 'disponible' ? n + 1 : n), 0);

// Nombre de bornes par ville
const parVille = bornes.reduce((acc, b) => {
  acc[b.ville] = (acc[b.ville] ?? 0) + 1;
  return acc;
}, {});`}</code>
          </pre>
        </details>
      </section>
    </div>
  );
}
