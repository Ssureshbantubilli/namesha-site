import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// If you deploy to https://<user>.github.io/<repo>/  set BASE=/<repo>/
// Example: BASE=/suresh-profile/ npm run build
const base = process.env.BASE || '/';

export default defineConfig({
  plugins: [react()],
  base,
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          motion: ['framer-motion'],
        },
      },
    },
  },
  server: {
    port: 5173,
    host: true,
  },
});
