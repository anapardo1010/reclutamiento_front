import { defineConfig } from 'vite';
import proxyConfig from './proxy.config.json';

/**
 * Vite lee proxy.config.json y configura el servidor de desarrollo
 * para redirigir todas las llamadas que empiecen con /api
 * hacia http://localhost:8080. Así el frontend puede llamar a
 * fetch('/api/v1/candidatos') sin necesidad de poner el host completo,
 * y el navegador no genera errores de CORS porque la solicitud "parece"
 * ir al mismo origen.
 */
export default defineConfig({
  server: {
    port: 4200,
    proxy: proxyConfig,
  },
});
