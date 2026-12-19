// Runs the Node-style (req, res) handlers of the app on a Fetch API Request.
import { Buffer } from 'node:buffer';

export function nodeResponse() {
  const headers = new Headers();
  let done;
  const finished = new Promise((resolve) => { done = resolve; });
  const res = {
    statusCode: 200, headersSent: false, writableEnded: false,
    setHeader(k, v) { headers.set(k, String(v)); },
    writeHead(status, extra = {}) { res.statusCode = status; for (const [k, v] of Object.entries(extra)) headers.set(k, String(v)); res.headersSent = true; },
    end(body) {
      if (res.writableEnded) return;
      res.writableEnded = res.headersSent = true;
      const empty = body === undefined || body === null || [101, 204, 205, 304].includes(res.statusCode);
      done(new Response(empty ? null : body, { status: res.statusCode, headers }));
    }
  };
  return { res, finished, headers };
}

export async function nodeRequest(request, maxBytes) {
  const url = new URL(request.url);
  const headers = Object.fromEntries(request.headers);
  // Cloudflare sets cf-connecting-ip itself, so it cannot be spoofed by the client.
  headers['x-forwarded-for'] = headers['cf-connecting-ip'] || '';
  let body = Buffer.alloc(0);
  if (request.body) {
    const chunks = []; let size = 0;
    for await (const chunk of request.body) {
      size += chunk.length; chunks.push(chunk);
      if (size > maxBytes) break; // readBody() answers 413
    }
    body = Buffer.concat(chunks);
  }
  return { method: request.method, url: url.pathname + url.search, headers, rawBody: body, socket: { remoteAddress: headers['cf-connecting-ip'] || '' } };
}
