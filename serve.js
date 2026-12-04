// Server statis sederhana untuk pengembangan lokal. Tidak ada API atau database.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
const root = resolve(process.argv.includes('--dist') ? 'dist' : '.');
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ttf': 'font/ttf' };
const publicFiles = new Set(['index.html', 'app.js', 'auth.js', 'family-data.js', 'style.css', 'experiments.json', 'manifest.webmanifest', 'sw.js']);
http.createServer(async (req, res) => {
  if (!['GET', 'HEAD'].includes(req.method)) { res.writeHead(405); return res.end(); }
  let file;
  try { const { pathname } = new URL(req.url, 'http://localhost'); file = decodeURIComponent(pathname === '/' ? '/index.html' : pathname).slice(1); }
  catch { res.writeHead(400); return res.end(); }
  if (!publicFiles.has(file) && !/^assets\/[a-zA-Z0-9_.-]+$/.test(file)) { res.writeHead(404); return res.end('Not found'); }
  const path = resolve(root, file);
  if (!path.startsWith(root + sep)) { res.writeHead(404); return res.end('Not found'); }
  try {
    const data = await readFile(path);
    res.writeHead(200, { 'Content-Type': mime[file.slice(file.lastIndexOf('.'))] || 'application/octet-stream', 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' });
    res.end(req.method === 'HEAD' ? undefined : data);
  } catch { res.writeHead(404); res.end('Not found'); }
}).listen(Number(process.env.PORT || 5173), '127.0.0.1', () => console.log(`Genius Kids Lab: http://localhost:${process.env.PORT || 5173}`));
