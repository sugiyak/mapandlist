import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // relative paths, so the same build works at /mapandlist/ on GitHub Pages and at the root elsewhere
  base: './',
});
