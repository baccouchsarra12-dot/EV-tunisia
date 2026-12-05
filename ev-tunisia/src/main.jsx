import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
// Polices embarquées (sous-ensemble latin) : aucune connexion internet nécessaire.
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/poppins/latin-600.css';
import '@fontsource/poppins/latin-700.css';
import 'leaflet/dist/leaflet.css';
import './index.css';
import App from './App.jsx';

// HashRouter : les URL fonctionnent aussi sur un hébergement statique (GitHub Pages).
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </React.StrictMode>,
);
