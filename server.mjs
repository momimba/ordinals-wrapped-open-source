import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fetchThumbnailAsset, normalizeAddress, wrapAddress } from './data.mjs';

const publicPath = fileURLToPath(new URL('./public/', import.meta.url));
const INSCRIPTION_ID_RE = /^[a-f0-9]{64}i\d+$/i;

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg'
};

function sendJson(response, status, data) {
  if (response.destroyed) return;
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  response.end(JSON.stringify(data));
}

async function handle(request, response) {
  const url = new URL(request.url, 'http://localhost');
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  if (url.pathname === '/healthz') {
    response.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }).end('ok');
    return;
  }

  if (url.pathname === '/api/thumb') {
    const id = (url.searchParams.get('id') || '').trim();
    if (!INSCRIPTION_ID_RE.test(id)) {
      response.writeHead(400, { 'Cache-Control': 'no-store' }).end();
      return;
    }
    const cancellation = new AbortController();
    const abort = () => cancellation.abort();
    response.once('close', abort);
    try {
      const asset = await fetchThumbnailAsset(id, {
        signal: cancellation.signal,
        key: process.env.XVERSE_API_KEY,
        preferDirect: url.searchParams.get('mode') === 'direct'
      });
      if (cancellation.signal.aborted || response.destroyed) return;
      if (!asset) {
        response.writeHead(404, { 'Cache-Control': 'no-store' }).end();
        return;
      }
      response.writeHead(200, {
        'Content-Type': asset.contentType,
        'Content-Length': asset.body.length,
        'Cache-Control': 'public, max-age=21600',
        'X-Content-Type-Options': 'nosniff'
      });
      response.end(request.method === 'HEAD' ? undefined : asset.body);
    } catch {
      if (!cancellation.signal.aborted && !response.destroyed && !response.headersSent) {
        response.writeHead(404, { 'Cache-Control': 'no-store' }).end();
      }
    } finally {
      response.off('close', abort);
      cancellation.abort();
    }
    return;
  }

  if (url.pathname === '/api/wrap') {
    const address = normalizeAddress(url.searchParams.get('address') || '');
    if (!address) {
      sendJson(response, 400, { error: 'Enter a valid Taproot Ordinals address starting with bc1p…' });
      return;
    }
    const cancellation = new AbortController();
    const abort = () => cancellation.abort();
    response.once('close', abort);
    try {
      const result = await wrapAddress(address, { signal: cancellation.signal, key: process.env.XVERSE_API_KEY });
      sendJson(response, 200, result);
    } catch (error) {
      if (!cancellation.signal.aborted) sendJson(response, error.status || 502, {
        error: error.status ? error.message : 'Couldn’t reach the Bitcoin index. Try again in a moment.'
      });
    } finally {
      response.off('close', abort);
      cancellation.abort();
    }
    return;
  }

  const name = url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname.slice(1));
  const file = resolve(publicPath, name);
  const ext = name.slice(name.lastIndexOf('.')).toLowerCase();
  const type = mime[ext];
  if (!type || !file.startsWith(publicPath.endsWith(sep) ? publicPath : publicPath + sep)) {
    response.writeHead(404).end();
    return;
  }

  try {
    const info = await stat(file);
    if (!info.isFile()) {
      response.writeHead(404).end();
      return;
    }
    const size = info.size;
    const cacheControl = ext === '.html' || ext === '.js' || ext === '.css'
      ? 'no-cache'
      : 'public, max-age=86400';
    const rangeHeader = request.headers.range;

    if (rangeHeader && rangeHeader.startsWith('bytes=')) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
      if (!match || (match[1] === '' && match[2] === '')) {
        response.writeHead(416, { 'Content-Range': `bytes */${size}` }).end();
        return;
      }
      let start;
      let end;
      if (match[1] === '') {
        const suffix = Number(match[2]);
        start = Math.max(0, size - suffix);
        end = size - 1;
      } else {
        start = Number(match[1]);
        end = match[2] === '' ? size - 1 : Math.min(size - 1, Number(match[2]));
      }
      if (!Number.isFinite(start) || !Number.isFinite(end) || start > end || start >= size) {
        response.writeHead(416, { 'Content-Range': `bytes */${size}` }).end();
        return;
      }
      response.writeHead(206, {
        'Content-Type': type,
        'Content-Range': `bytes ${start}-${end}/${size}`,
        'Content-Length': end - start + 1,
        'Accept-Ranges': 'bytes',
        'Cache-Control': cacheControl
      });
      if (request.method === 'HEAD') {
        response.end();
        return;
      }
      const stream = createReadStream(file, { start, end });
      stream.on('error', () => response.destroy());
      response.on('close', () => stream.destroy());
      stream.pipe(response);
      return;
    }

    response.writeHead(200, {
      'Content-Type': type,
      'Content-Length': size,
      'Accept-Ranges': 'bytes',
      'Cache-Control': cacheControl
    });
    if (request.method === 'HEAD') {
      response.end();
      return;
    }
    const stream = createReadStream(file);
    stream.on('error', () => response.destroy());
    response.on('close', () => stream.destroy());
    stream.pipe(response);
  } catch {
    response.writeHead(404).end();
  }
}

const host = process.env.HOST || '0.0.0.0';
const port = Number(process.env.PORT || 5173);
createServer((request, response) => {
  handle(request, response).catch(() => {
    if (!response.headersSent) response.writeHead(400);
    response.end();
  });
}).listen(port, host, () => console.log(`Ordinals Wrapped · http://${host}:${port}`));