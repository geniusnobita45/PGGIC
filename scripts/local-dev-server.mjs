import http from 'node:http';
import path from 'node:path';
import { promises as fs, createReadStream } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.env.PORT || 4173);

const manifestResult = spawnSync(process.execPath, [path.join(root, 'scripts', 'generate-manifest.mjs')], { stdio: 'inherit' });
if (manifestResult.status !== 0) process.exit(manifestResult.status || 1);

const standaloneResult = spawnSync(process.execPath, [path.join(root, 'scripts', 'build-standalone.mjs')], { stdio: 'inherit' });
if (standaloneResult.status !== 0) {
  const fallbackPath = path.join(root, '.standalone', 'index.html');
  try {
    await fs.access(fallbackPath);
    console.warn('Standalone rebuild was unavailable; serving the included validated fallback build.');
  } catch {
    process.exit(standaloneResult.status || 1);
  }
}

const mime = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.txt': 'text/plain; charset=utf-8',
};

function safePath(base, requestPath) {
  const resolved = path.resolve(base, '.' + requestPath);
  return resolved.startsWith(base) ? resolved : null;
}

const server = http.createServer(async (request, response) => {
  try {
    const url = new URL(request.url || '/', `http://${request.headers.host || 'localhost'}`);
    const pathname = decodeURIComponent(url.pathname);
    let filePath;
    if (pathname === '/' || pathname === '/index.html') filePath = path.join(root, '.standalone', 'index.html');
    else if (pathname === '/standalone.js' || pathname === '/standalone.css') filePath = path.join(root, '.standalone', pathname.slice(1));
    else filePath = safePath(path.join(root, 'public'), pathname);
    if (!filePath) throw new Error('Invalid path.');
    const stat = await fs.stat(filePath);
    if (!stat.isFile()) throw new Error('Not a file.');
    const extension = path.extname(filePath).toLowerCase();
    response.statusCode = 200;
    response.setHeader('Content-Type', mime[extension] || 'application/octet-stream');
    response.setHeader('Cache-Control', pathname.startsWith('/frames_30fps/') ? 'public, max-age=31536000, immutable' : 'no-cache');
    response.setHeader('Content-Length', stat.size);
    if (request.method === 'HEAD') return response.end();
    createReadStream(filePath).pipe(response);
  } catch {
    response.statusCode = 404;
    response.setHeader('Content-Type', 'text/plain; charset=utf-8');
    response.end('Not found');
  }
});

server.listen(port, '0.0.0.0', () => {
  console.log(`Integrated local test server: http://localhost:${port}`);
});
