import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' ensures assets resolve cleanly on GitLab Pages subpaths
export default defineConfig({
  base: './',
  plugins: [react()],
});
