import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:3000',
      // Uploaded complaint photos must reach the API server in dev too —
      // without this the SPA fallback returns index.html (broken images).
      '/uploads': 'http://localhost:3000',
    },
  },
});
