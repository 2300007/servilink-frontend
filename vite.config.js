import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // GitHub Pages serves the site from /servilink-frontend/; local dev stays at /
  base: process.env.VITE_BASE || '/',
  plugins: [react()],
  server: {
    port: 5173,
    // The project lives in OneDrive: wait until a saved file is fully written before reloading,
    // otherwise Vite can pick up an empty module ("does not provide an export named 'default'").
    watch: { awaitWriteFinish: { stabilityThreshold: 250, pollInterval: 50 } },
  },
});
