import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Using './' ensures assets resolve cleanly on both https://<user>.github.io/<repo>/ and custom domains
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: 'dist',
    sourcemap: false
  }
});
