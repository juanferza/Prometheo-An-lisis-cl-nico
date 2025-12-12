import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  server: {
    proxy: {
      '/api': {
        target: 'https://am.atheneasoluciones.com',
        changeOrigin: true,
        secure: false,
        configure: (proxy, _options) => {
          proxy.on('proxyReq', (proxyReq, req, _res) => {
            // Manually overwrite Origin with the target URL to satisfy backend checks
            proxyReq.setHeader('Origin', 'https://am.atheneasoluciones.com');
          });
        },
      },
    },
  },
});
