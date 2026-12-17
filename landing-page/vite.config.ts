import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  ssgOptions: {
    script: 'async',
    formatting: 'none',
    dirStyle: 'nested',
    beastiesOptions: false,
  },
  build: {
    target: 'es2020',
    sourcemap: false,
    cssCodeSplit: true,
  },
  server: {
    // Reachable from other devices (phones on Tailscale or the LAN): listen on every interface,
    // and accept Tailscale MagicDNS names (e.g. <machine>.<tailnet>.ts.net) as Host headers.
    host: true,
    port: 5173,
    allowedHosts: ['.ts.net'],
  },
  preview: {
    // Allow reverse-proxy host headers (Coolify/Traefik health checks and domain aliases).
    allowedHosts: true,
  },
});
