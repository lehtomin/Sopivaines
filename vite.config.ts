import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative base so the same build works at any path, e.g. https://<user>.github.io/<repo>/
  base: './',
  plugins: [
    react(),
    VitePWA({
      // The new version waits until the user chooses to update, so the app never changes under them mid-use.
      registerType: 'prompt',
      includeAssets: ['favicon.ico', 'logo.svg', 'apple-touch-icon-180x180.png'],
      manifest: {
        name: 'Sopivaines',
        short_name: 'Sopivaines',
        description: 'Skannaa elintarvikkeen viivakoodi ja näe allergeenit ja ruokavaliosopivuus.',
        lang: 'fi',
        start_url: '.',
        scope: '.',
        display: 'standalone',
        orientation: 'portrait',
        theme_color: '#315f46',
        background_color: '#f7f3e9',
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        runtimeCaching: [
          {
            // Barcode decoder used only where the browser has no built-in one (e.g. iPhone).
            urlPattern: ({ url }) => url.pathname.endsWith('.wasm'),
            handler: 'CacheFirst',
            options: { cacheName: 'barcode-decoder' },
          },
          {
            urlPattern: ({ url }) => url.hostname === 'images.openfoodfacts.org',
            handler: 'CacheFirst',
            options: {
              cacheName: 'product-images',
              cacheableResponse: { statuses: [0, 200] },
              expiration: { maxEntries: 120, maxAgeSeconds: 60 * 60 * 24 * 30 },
            },
          },
        ],
      },
    }),
  ],
});
