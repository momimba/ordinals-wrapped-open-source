import { fetchThumbnailAsset, normalizeAddress, wrapAddress } from '../data.mjs';

const INSCRIPTION_ID_RE = /^[a-f0-9]{64}i\d+$/i;

function jsonResponse(status, data, method = 'GET', extraHeaders = {}) {
  return new Response(method === 'HEAD' ? null : JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders
    }
  });
}

export default {
  async fetch(request) {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
    }

    const url = new URL(request.url);
    const route = (
      url.searchParams.get('__route') ||
      url.pathname.replace(/^\/api\/?/, '').replace(/^\/+/, '')
    ).toLowerCase();

    if (route === 'healthz') {
      return new Response(request.method === 'HEAD' ? null : 'ok', {
        status: 200,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'no-store'
        }
      });
    }

    if (route === 'thumb') {
      const id = (url.searchParams.get('id') || '').trim();
      if (!INSCRIPTION_ID_RE.test(id)) {
        return new Response(null, { status: 400, headers: { 'Cache-Control': 'no-store' } });
      }
      try {
        const asset = await fetchThumbnailAsset(id, {
          signal: request.signal,
          key: process.env.XVERSE_API_KEY,
          preferDirect: url.searchParams.get('mode') === 'direct'
        });
        if (request.signal?.aborted) return new Response(null, { status: 499 });
        if (!asset) {
          return new Response(null, { status: 404, headers: { 'Cache-Control': 'no-store' } });
        }
        return new Response(request.method === 'HEAD' ? null : asset.body, {
          status: 200,
          headers: {
            'Content-Type': asset.contentType,
            'Content-Length': String(asset.body.length),
            'Cache-Control': 'public, max-age=21600',
            'Vercel-CDN-Cache-Control': 'public, max-age=21600, stale-while-revalidate=86400',
            'X-Content-Type-Options': 'nosniff'
          }
        });
      } catch {
        return new Response(null, { status: 404, headers: { 'Cache-Control': 'no-store' } });
      }
    }

    if (route === 'wrap') {
      const address = normalizeAddress(url.searchParams.get('address') || '');
      if (!address) {
        return jsonResponse(
          400,
          { error: 'Enter a valid Taproot Ordinals address starting with bc1p…' },
          request.method
        );
      }
      try {
        const result = await wrapAddress(address, {
          signal: request.signal,
          key: process.env.XVERSE_API_KEY
        });
        const cdnCache = result?.holdings
          ? 'public, max-age=1800, stale-while-revalidate=3600'
          : 'public, max-age=60';
        return jsonResponse(200, result, request.method, {
          'Cache-Control': 'public, max-age=0, must-revalidate',
          'Vercel-CDN-Cache-Control': cdnCache
        });
      } catch (error) {
        if (request.signal?.aborted) return new Response(null, { status: 499 });
        return jsonResponse(
          error.status || 502,
          { error: error.status ? error.message : 'Couldn’t reach the Bitcoin index. Try again in a moment.' },
          request.method
        );
      }
    }

    return new Response(null, { status: 404, headers: { 'Cache-Control': 'no-store' } });
  }
};
