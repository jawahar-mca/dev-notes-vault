import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Using './' works on both root domains and GitHub Pages project subpaths.
// If deploying to a fixed subpath, you can change this to '/your-repo-name/'.
export default defineConfig({
  plugins: [react()],
  base: './',
});
