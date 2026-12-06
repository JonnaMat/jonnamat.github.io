import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Detail pages are real directories (/cards/<slug>/), so assets use root URLs.
  base: '/',
});
