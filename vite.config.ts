import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

interface ServerHandlerModule {
  handleHealthzRequest: () => { status: number; body: unknown };
  handleDispatchRequest: (
    rawBody: unknown,
    clientIp: string,
  ) => Promise<{ status: number; body: unknown }>;
}

function localApiPlugin(): Plugin {
  return {
    name: 'local-api-middleware',
    configureServer(server) {
      server.middlewares.use('/healthz', (req, res, next) => {
        if (req.method !== 'GET') {
          next();
          return;
        }
        void (async () => {
          const mod = (await server.ssrLoadModule('/server/handler.ts')) as ServerHandlerModule;
          const result = mod.handleHealthzRequest();
          res.statusCode = result.status;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(result.body));
        })();
      });

      server.middlewares.use('/api/dispatch', (req, res, next) => {
        if (req.method !== 'POST') {
          next();
          return;
        }
        const chunks: Buffer[] = [];
        req.on('data', (chunk: Buffer) => {
          chunks.push(chunk);
        });
        req.on('end', () => {
          void (async () => {
            const rawBody = Buffer.concat(chunks).toString('utf8');
            let parsed: unknown = {};
            if (rawBody.length > 0) {
              try {
                parsed = JSON.parse(rawBody);
              } catch {
                res.statusCode = 400;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ error: 'Invalid JSON payload' }));
                return;
              }
            }
            const mod = (await server.ssrLoadModule('/server/handler.ts')) as ServerHandlerModule;
            const clientIp = req.socket.remoteAddress ?? '127.0.0.1';
            const result = await mod.handleDispatchRequest(parsed, clientIp);
            res.statusCode = result.status;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(result.body));
          })();
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localApiPlugin()],
  server: {
    port: 5173,
  },
});
