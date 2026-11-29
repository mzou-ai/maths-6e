/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// GitHub Pages sert l'app sous /<nom-du-dépôt>/ : BASE_PATH est posé par le workflow de déploiement.
const base = process.env.BASE_PATH ?? '/';

export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Maths 6e',
        short_name: 'Maths 6e',
        lang: 'fr',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#fdf8f0',
        theme_color: '#fdf8f0',
        start_url: base,
        scope: base,
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png}'] },
    }),
  ],
  server: { host: true },
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
});
