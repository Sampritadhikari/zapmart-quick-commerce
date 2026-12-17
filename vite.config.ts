import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss({ optimize: false })],
  css: {
    transformer: 'lightningcss',
    lightningcss: {
      targets: {
        chrome: 80 << 16,
        edge: 80 << 16,
        firefox: 78 << 16,
        safari: 14 << 16,
        ios_saf: 14 << 16,
        android: 80 << 16,
        samsung: 13 << 16,
      },
      errorRecovery: true,
    },
  },
  build: {
    target: ['es2020', 'chrome80', 'edge80', 'firefox78', 'safari14'],
    cssTarget: ['chrome80', 'edge80', 'firefox78', 'safari14'],
    cssMinify: 'lightningcss',
  },
});
