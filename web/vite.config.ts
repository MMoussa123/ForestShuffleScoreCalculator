import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' makes the build work from any sub-path (GitHub Pages, Netlify, a USB stick...).
export default defineConfig({
  base: './',
  plugins: [react()],
  // The scoring engine (WebAssembly, ~250 KB) is embedded in the JS bundle.
  build: { chunkSizeWarningLimit: 800 },
});
