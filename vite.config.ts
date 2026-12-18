import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [{
            // Карта остаётся ленивой, библиотека кешируется независимо от страницы.
            name: 'leaflet-vendor',
            test: /[\\\/]node_modules[\\\/](?:leaflet|react-leaflet|@react-leaflet)[\\\/]/,
            includeDependenciesRecursively: false,
          }],
        },
      },
    },
  },
  server: {
    proxy: {
      // Наш API: /api/* -> localhost:4000
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
    },
  },
});
