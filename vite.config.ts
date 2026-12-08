import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import type { Handlers } from './server/handler';
import type { handleApiRequest } from './server/http';

interface ApiModules {
  handler: { getHandlers: () => Handlers };
  http: { handleApiRequest: typeof handleApiRequest };
}

/** Serves /api/* from the same framework-agnostic handlers during `vite dev`. */
function localApiPlugin(): Plugin {
  return {
    name: 'medair-local-api',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url?.startsWith('/api/') && !req.url?.startsWith('/healthz')) {
          next();
          return;
        }
        void (async () => {
          const modules: ApiModules = {
            handler: (await server.ssrLoadModule('/server/handler.ts')) as ApiModules['handler'],
            http: (await server.ssrLoadModule('/server/http.ts')) as ApiModules['http'],
          };
          const handled = await modules.http.handleApiRequest(
            req,
            res,
            modules.handler.getHandlers(),
          );
          if (!handled) next();
        })().catch(next);
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localApiPlugin()],
  server: { port: 5173 },
  build: { target: 'es2022', sourcemap: false },
});
