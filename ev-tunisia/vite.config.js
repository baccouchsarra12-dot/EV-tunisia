import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// - `npm run build`           : build classique dans dist/ (à héberger, ex. GitHub Pages).
//   base './' : fonctionne depuis n'importe quel sous-dossier.
// - `npm run build:hors-ligne` : UN SEUL fichier HTML (JS, CSS, polices et carte intégrés)
//   qui s'ouvre par double-clic, sans serveur et sans connexion internet.
export default defineConfig(({ mode }) => {
  const horsLigne = mode === 'hors-ligne';
  return {
    plugins: horsLigne ? [react(), viteSingleFile()] : [react()],
    base: './',
    build: horsLigne
      ? { outDir: 'dist-hors-ligne', assetsInlineLimit: 100_000_000, cssCodeSplit: false, emptyOutDir: true }
      : {},
  };
});
