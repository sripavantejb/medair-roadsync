import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { handleDispatchRequest, handleHealthzRequest } from './handler';

const PORT = Number(process.env.PORT ?? '8080');
const DIST_DIR = join(process.cwd(), 'dist');

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

const server = createServer((req, res) => {
  void (async () => {
    const urlPath = (req.url ?? '/').split('?')[0] ?? '/';

    if (req.method === 'GET' && urlPath === '/healthz') {
      const health = handleHealthzRequest();
      res.writeHead(health.status, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(health.body));
      return;
    }

    if (req.method === 'POST' && urlPath === '/api/dispatch') {
      const chunks: Buffer[] = [];
      for await (const chunk of req) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
      }
      let parsed: unknown;
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        parsed = raw.length > 0 ? JSON.parse(raw) : {};
      } catch {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON payload' }));
        return;
      }

      const clientIp = req.socket.remoteAddress ?? '127.0.0.1';
      const result = await handleDispatchRequest(parsed, clientIp);
      res.writeHead(result.status, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(result.body));
      return;
    }

    const relativePath = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
    const safePath = normalize(join(DIST_DIR, relativePath));
    if (!safePath.startsWith(DIST_DIR)) {
      res.writeHead(403, { 'Content-Type': 'text/plain' });
      res.end('Forbidden');
      return;
    }

    try {
      const content = await readFile(safePath);
      const contentType = MIME_TYPES[extname(safePath)] ?? 'application/octet-stream';
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content);
    } catch {
      const indexHtml = await readFile(join(DIST_DIR, 'index.html'));
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(indexHtml);
    }
  })();
});

server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
