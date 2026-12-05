import { NavLink, Link } from 'react-router-dom';
import { Home, Map, List, BarChart3, Zap } from 'lucide-react';

const LIENS = [
  { to: '/', label: 'Accueil', icone: Home, fin: true },
  { to: '/carte', label: 'Carte', icone: Map },
  { to: '/bornes', label: 'Bornes', icone: List },
  { to: '/statistiques', label: 'Statistiques', icone: BarChart3 },
];

/** Logo de l'application. */
export function Logo() {
  return (
    <Link to="/" className="logo" aria-label="EV Tunisia — accueil">
      <span className="logo__badge">
        <Zap size={18} strokeWidth={2.6} />
      </span>
      <span className="logo__texte">
        <b>
          EV <em>Tunisia</em>
        </b>
        <small>Localisez • Trouvez • Rechargez</small>
      </span>
    </Link>
  );
}

/** En-tête avec la navigation principale (bureau). */
export function EnTete() {
  return (
    <header className="en-tete">
      <div className="conteneur en-tete__interne">
        <Logo />
        <nav className="nav" aria-label="Navigation principale">
          {LIENS.map(({ to, label, icone: Icone, fin }) => (
            <NavLink key={to} to={to} end={fin} className={({ isActive }) => (isActive ? 'actif' : '')}>
              <Icone size={17} /> {label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}

/** Barre de navigation inférieure (mobile), comme sur l'application téléphone. */
export function NavigationMobile() {
  return (
    <nav className="nav-mobile" aria-label="Navigation mobile">
      {LIENS.map(({ to, label, icone: Icone, fin }) => (
        <NavLink key={to} to={to} end={fin} className={({ isActive }) => (isActive ? 'actif' : '')}>
          <Icone size={20} />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

/** Pied de page. */
export function PiedDePage() {
  return (
    <footer className="pied">
      <div className="conteneur pied__interne">
        <Logo />
        <p>
          Projet React JS — manipulation des données avec <code>map()</code>, <code>filter()</code> et{' '}
          <code>reduce()</code>.
          <br />
          Données de démonstration (fictives) · Fond de carte : Natural Earth / OpenStreetMap.
        </p>
      </div>
    </footer>
  );
}
