// Local stand-in for Vercel Functions: serves api/<name>.ts at http://127.0.0.1:8080/api/<name>.
// Vite (npm run dev) proxies /api here. Run: npm run dev:api
import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import { Readable } from 'node:stream';
import { pathToFileURL } from 'node:url';

const PORT = 8080;

createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', `http://${req.headers.host}`);
  const name = url.pathname.match(/^\/api\/([a-z-]+)$/)?.[1];
  const file = name && `api/${name}.ts`;
  if (!file || !existsSync(file)) {
    res.writeHead(404, { 'Content-Type': 'application/json' }).end('{"error":"Not found"}');
    return;
  }

  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (typeof value === 'string') headers.set(key, value);
    else if (Array.isArray(value)) headers.set(key, value.join(', '));
  }
  headers.set('x-real-ip', req.socket.remoteAddress ?? '');
  const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
  const request = new Request(url, {
    method: req.method,
    headers,
    body: hasBody ? (Readable.toWeb(req) as ReadableStream) : undefined,
    // @ts-expect-error Node's fetch needs duplex for streamed request bodies.
    duplex: 'half',
  });

  const handler = (await import(pathToFileURL(file).href)).default as { fetch(r: Request): Promise<Response> };
  const response = await handler.fetch(request);
  const out: Record<string, string | string[]> = {};
  response.headers.forEach((value, key) => {
    out[key] = key === 'set-cookie' ? response.headers.getSetCookie() : value;
  });
  res.writeHead(response.status, out);
  res.end(Buffer.from(await response.arrayBuffer()));
}).listen(PORT, '127.0.0.1', () => console.log(`API lokal: http://127.0.0.1:${PORT}/api/*`));
