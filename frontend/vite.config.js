import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import viteCompression from 'vite-plugin-compression';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    ...(mode === 'production'
      ? [
          viteCompression({ algorithm: 'gzip', ext: '.gz' }),
          viteCompression({ algorithm: 'brotliCompress', ext: '.br' }),
        ]
      : []),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      'lottie-web': 'lottie-web/build/player/lottie_light',
    },
  },
  server: {
    port: 5173,
    strictPort: true,
  },
  build: {
    sourcemap: false,
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'query-vendor': ['@tanstack/react-query', 'axios', 'zustand'],
          'motion-vendor': ['framer-motion'],
          'charts-vendor': ['recharts'],
          'spline-vendor': ['@splinetool/react-spline'],
          'fx-vendor': ['lottie-web', '@lordicon/react', 'react-snowfall', 'canvas-confetti'],
          'i18n-vendor': ['i18next', 'react-i18next'],
          'ui-vendor': [
            'lucide-react',
            'sonner',
            'cmdk',
            'embla-carousel-react',
            '@radix-ui/react-dialog',
            '@radix-ui/react-dropdown-menu',
            '@radix-ui/react-select',
            '@radix-ui/react-popover',
            '@radix-ui/react-tabs',
            '@radix-ui/react-tooltip',
          ],
        },
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './tests/setup.js',
    css: true,
  },
}));
