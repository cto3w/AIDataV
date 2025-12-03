import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api/ollama': {
        target: 'https://ollama.com',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/api\/ollama/, '/api/generate'),
        configure: (proxy, options) => {
          proxy.on('proxyReq', (proxyReq, req, res) => {
            // 确保认证头部被正确转发
            console.log('Proxying request to Ollama API');
          });
        }
      }
    }
  },
  define: {
    global: 'globalThis',
  }
});