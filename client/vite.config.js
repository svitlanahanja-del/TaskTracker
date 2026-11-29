import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// /api проксюється на Express, тож cookie працюють як на одному домені
export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': 'http://localhost:3001' } },
});
