import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    // Allow any Host header (e.g. ngrok tunnel domains) in dev.
    allowedHosts: true,
  },
  preview: {
    host: true,
    allowedHosts: true,
  },
});
