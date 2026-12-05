import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, GeoJSON, Marker, Popup, Tooltip, useMap } from 'react-leaflet';
import L from 'leaflet';
import region from '../data/region.json';
import { LIBELLES_STATUT } from '../utils/filtres.js';
import { formatPrix, formatPuissance } from '../utils/format.js';
import { emprise, elargirEmprise } from '../utils/statistiques.js';

/** Centre et limites de la Tunisie. */
const CENTRE_TUNISIE = [34.6, 9.6];
/** Emprise de la Tunisie (sud-ouest, nord-est). */
export const EMPRISE_TUNISIE = [
  [30.2, 7.5],
  [37.6, 11.7],
];
/** Zone de navigation autorisée. */
const LIMITES = [
  [24.0, -2.0],
  [44.0, 22.0],
];

const tunisie = region.features.filter((f) => f.properties.tunisie);
const voisins = region.features.filter((f) => !f.properties.tunisie);

/** Étiquettes affichées sur la carte stylisée. */
const ETIQUETTES = [
  { texte: 'Mer Méditerranée', position: [38.15, 10.4], classe: 'etiquette--mer' },
  { texte: 'ALGÉRIE', position: [33.6, 6.9], classe: '' },
  { texte: 'LIBYE', position: [31.4, 12.4], classe: '' },
  { texte: 'SICILE', position: [37.55, 14.1], classe: '' },
];

const ICONE_ECLAIR =
  '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M13 2 4.5 13.2c-.3.4 0 .8.4.8H11l-1 8 8.5-11.2c.3-.4 0-.8-.4-.8H13l1-8Z"/></svg>';

/** Crée l'icône (pin) d'une borne selon son statut. */
const creerIcone = (borne, actif) =>
  L.divIcon({
    className: 'marqueur-conteneur',
    html: `<div class="marqueur marqueur--${borne.statut}${actif ? ' marqueur--actif' : ''}"><span>${ICONE_ECLAIR}</span></div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 34],
    popupAnchor: [0, -32],
    tooltipAnchor: [14, -20],
  });

/** Indique si le navigateur est connecté à internet (mis à jour en direct). */
function useConnexion() {
  const [enLigne, setEnLigne] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine));
  useEffect(() => {
    const maj = () => setEnLigne(navigator.onLine);
    window.addEventListener('online', maj);
    window.addEventListener('offline', maj);
    return () => {
      window.removeEventListener('online', maj);
      window.removeEventListener('offline', maj);
    };
  }, []);
  return enLigne;
}

/** Recentre la carte quand la borne sélectionnée change. */
function Recentrer({ borne, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (borne) map.flyTo([borne.latitude, borne.longitude], zoom, { duration: 0.8 });
  }, [borne, zoom, map]);
  return null;
}

/** Recadre la carte sur les bornes affichées quand les filtres changent. */
function SuivreFiltres({ bornes }) {
  const map = useMap();
  const premierRendu = useRef(true);
  const cle = bornes.map((b) => b.id).join(',');
  useEffect(() => {
    if (premierRendu.current) {
      premierRendu.current = false; // le cadrage initial est fait par MapContainer
      return;
    }
    const limites = elargirEmprise(emprise(bornes));
    if (limites) map.flyToBounds(limites, { padding: [50, 50], duration: 0.6 });
  }, [cle, map]); // « cle » résume la liste des bornes affichées
  return null;
}

/** Corrige la taille de la carte quand son conteneur change. */
function AjusterTaille() {
  const map = useMap();
  useEffect(() => {
    const t = setTimeout(() => map.invalidateSize(), 150);
    return () => clearTimeout(t);
  }, [map]);
  return null;
}

/**
 * Module cartographique : affiche les bornes sur la carte de la Tunisie.
 * @param {object[]} bornes       bornes à afficher
 * @param {number}   selectionId  id de la borne sélectionnée (optionnel)
 * @param {function} onSelect     callback lors du clic sur un marqueur
 */
export default function CarteTunisie({
  bornes,
  selectionId = null,
  onSelect,
  centre = CENTRE_TUNISIE,
  zoom = 6,
  limites = null,
  zoomSelection = 9,
  hauteur = '100%',
  compacte = false,
  suivreFiltres = false,
}) {
  const [fond, setFond] = useState('stylise'); // 'stylise' | 'plan'
  const enLigne = useConnexion();
  const selection = bornes.find((b) => b.id === selectionId);

  // Hors connexion, le fond OpenStreetMap ne peut pas se charger : on revient au fond vectoriel.
  useEffect(() => {
    if (!enLigne) setFond('stylise');
  }, [enLigne]);

  const styleTunisie =
    fond === 'stylise'
      ? { color: '#0b2a1f', weight: 1.2, fillColor: '#12372a', fillOpacity: 1 }
      : { color: '#16a34a', weight: 2, fillColor: '#16a34a', fillOpacity: 0.06 };

  return (
    <div className={`carte carte--${fond}`} style={{ height: hauteur }}>
      {!compacte && (
        <div className="carte__fonds" role="group" aria-label="Fond de carte">
          <button
            type="button"
            className={fond === 'stylise' ? 'actif' : ''}
            onClick={() => setFond('stylise')}
          >
            Stylisée
          </button>
          <button
            type="button"
            className={fond === 'plan' ? 'actif' : ''}
            onClick={() => setFond('plan')}
            disabled={!enLigne}
            title={enLigne ? 'Fond OpenStreetMap (connexion internet requise)' : 'Indisponible hors connexion'}
          >
            Plan (OSM)
          </button>
        </div>
      )}

      <MapContainer
        {...(limites ? { bounds: limites, boundsOptions: { padding: [50, 50] } } : { center: centre, zoom })}
        minZoom={5}
        zoomSnap={0.25}
        maxZoom={17}
        maxBounds={LIMITES}
        scrollWheelZoom={!compacte}
        zoomControl={!compacte}
        attributionControl={fond === 'plan'}
        style={{ height: '100%', width: '100%' }}
      >
        <AjusterTaille />

        {fond === 'plan' && (
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
        )}

        {fond === 'stylise' && (
          <GeoJSON
            key="voisins"
            data={{ type: 'FeatureCollection', features: voisins }}
            style={{ color: '#c7d3cc', weight: 1, fillColor: '#eef2ee', fillOpacity: 1 }}
            interactive={false}
          />
        )}

        <GeoJSON
          key={`tunisie-${fond}`}
          data={{ type: 'FeatureCollection', features: tunisie }}
          style={styleTunisie}
          interactive={false}
        />

        {fond === 'stylise' &&
          !compacte &&
          ETIQUETTES.map((e) => (
            <Marker
              key={e.texte}
              position={e.position}
              interactive={false}
              icon={L.divIcon({ className: `etiquette ${e.classe}`, html: e.texte, iconSize: [160, 20] })}
            />
          ))}

        {bornes.map((borne) => (
          <Marker
            key={borne.id}
            position={[borne.latitude, borne.longitude]}
            icon={creerIcone(borne, borne.id === selectionId)}
            zIndexOffset={borne.id === selectionId ? 1000 : 0}
            eventHandlers={{ click: () => onSelect?.(borne.id) }}
          >
            <Tooltip direction="right">{borne.nom}</Tooltip>
            {!compacte && (
              <Popup>
                <div className="popup">
                  <strong>{borne.nom}</strong>
                  <span className="popup__ville">
                    {borne.ville} · {borne.gouvernorat}
                  </span>
                  <span className={`badge badge--${borne.statut}`}>{LIBELLES_STATUT[borne.statut]}</span>
                  <ul>
                    <li>
                      Puissance : <b>{formatPuissance(borne.puissance)}</b>
                    </li>
                    <li>
                      Tarif : <b>{formatPrix(borne.prix)}/kWh</b>
                    </li>
                    <li>
                      Points libres :{' '}
                      <b>
                        {borne.pointsLibres}/{borne.nombrePoints}
                      </b>
                    </li>
                  </ul>
                  <Link to={`/bornes/${borne.id}`} className="popup__lien">
                    Voir la fiche technique →
                  </Link>
                </div>
              </Popup>
            )}
          </Marker>
        ))}

        {suivreFiltres && <SuivreFiltres bornes={bornes} />}
        <Recentrer borne={selection} zoom={fond === 'plan' ? 14 : zoomSelection} />
      </MapContainer>

      {!compacte && (
        <div className="carte__legende" aria-label="Légende">
          <span>
            <i className="point point--disponible" /> Disponible
          </span>
          <span>
            <i className="point point--occupee" /> Occupée
          </span>
          <span>
            <i className="point point--maintenance" /> Maintenance
          </span>
        </div>
      )}
    </div>
  );
}
