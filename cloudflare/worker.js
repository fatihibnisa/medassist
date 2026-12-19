// Cloudflare entry point. Static files come from Workers Assets; the API and all data live in one Durable Object.
import { DurableObject } from 'cloudflare:workers';
import { bindStorage, persistedSecret } from '../src/platform/workers.js';
import { config } from '../src/config.js';
import { securityHeaders, serveSeo, fillIndex } from '../src/http.js';
import { initApp, handle } from '../src/app.js';
import { nodeRequest, nodeResponse } from './adapter.js';

// Without a configured PUBLIC_URL the address the visitor used is the public one (workers.dev or a custom domain).
function usePublicUrl(env, request) {
  if (!env.PUBLIC_URL) config.publicUrl = new URL(request.url).origin;
}

export class MedAssist extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.env = env;
    bindStorage(ctx.storage);
    if (!config.jwtSecret) config.jwtSecret = persistedSecret('jwt');
    ctx.blockConcurrencyWhile(initApp);
  }
  async fetch(request) {
    usePublicUrl(this.env, request);
    const req = await nodeRequest(request, config.maxUploadBytes + 1);
    const { res, finished } = nodeResponse();
    await handle(req, res);
    return finished;
  }
}

export default {
  async fetch(request, env) {
    usePublicUrl(env, request);
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) return env.DB.get(env.DB.idFromName('main')).fetch(request);

    const { res, finished, headers } = nodeResponse();
    securityHeaders(res);
    if (serveSeo(request, res, url.pathname)) return finished;
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Topilmadi', { status: 404, headers });

    const isIndex = url.pathname === '/' || url.pathname === '/index.html';
    let asset = isIndex ? null : await env.ASSETS.fetch(request);
    if (!asset || asset.status === 404) {
      // The app shell: "/" itself, or an unknown page answered with a real 404 status.
      const shell = await env.ASSETS.fetch(new URL('/', url));
      res.writeHead(isIndex ? 200 : 404, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
      res.end(request.method === 'HEAD' ? undefined : fillIndex(await shell.text()));
      return finished;
    }
    const out = new Headers(asset.headers);
    for (const [k, v] of headers) out.set(k, v);
    if (url.pathname === '/sw.js') out.set('Service-Worker-Allowed', '/');
    return new Response(asset.body, { status: asset.status, headers: out });
  }
};
