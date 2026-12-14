// Runs the shop's api/*.js handlers (written in the Node req/res style) on a Fetch-API host
// (Cloudflare Workers: cloudflare/worker.mjs, Netlify Functions: netlify/lib/adapter.mjs).
// run(handler) returns (request, context) => Response.
export function run(handler, extra, ipOf = (context, headers) => context?.ip || headers['x-nf-client-connection-ip'] || headers['cf-connecting-ip'] || '', before) {
  return async (request, context) => {
    if (before) await before();
    globalThis.__slCtx = context;                       // lets api/_wait.js reach context.waitUntil
    const url = new URL(request.url), headers = {};
    request.headers.forEach((v, k) => { headers[k] = v; });
    headers.host = headers.host || url.host;
    headers['x-forwarded-host'] = headers['x-forwarded-host'] || url.host;
    const ip = ipOf(context, headers);
    if (ip && !headers['x-forwarded-for']) headers['x-forwarded-for'] = ip;
    const query = {};
    for (const [k, v] of url.searchParams) query[k] = k in query ? [].concat(query[k], v) : v;
    if (extra) Object.assign(query, extra(url, context) || {});
    let body;
    if (!['GET', 'HEAD'].includes(request.method)) {
      const ct = (headers['content-type'] || '').toLowerCase(), buf = Buffer.from(await request.arrayBuffer());
      if (!buf.length) body = undefined;
      else if (ct.includes('json')) { try { body = JSON.parse(buf.toString('utf8')); } catch (e) { return new Response(JSON.stringify({ error: 'Invalid JSON' }), { status: 400, headers: { 'content-type': 'application/json' } }); } }
      else if (ct.includes('x-www-form-urlencoded')) body = Object.fromEntries(new URLSearchParams(buf.toString('utf8')));
      else if (ct.startsWith('text/')) body = buf.toString('utf8');
      else body = buf;
    }
    const req = { method: request.method, url: url.pathname + url.search, headers, query, body, cookies: {}, socket: { remoteAddress: ip } };
    return await new Promise((resolve, reject) => {
      const out = new Headers(); let done = false;
      const res = {
        statusCode: 200, headersSent: false,
        setHeader(k, v) { out.delete(k); for (const x of [].concat(v)) out.append(k, String(x)); return res; },
        getHeader(k) { return out.get(k) ?? undefined; }, removeHeader(k) { out.delete(k); }, hasHeader(k) { return out.has(k); },
        writeHead(code, h) { res.statusCode = code; if (h) for (const [k, v] of Object.entries(h)) res.setHeader(k, v); return res; },
        status(code) { res.statusCode = code; return res; },
        json(o) { if (!out.has('content-type')) out.set('content-type', 'application/json; charset=utf-8'); return res.end(JSON.stringify(o)); },
        send(b) { if (b !== null && typeof b === 'object' && !Buffer.isBuffer(b) && !(b instanceof Uint8Array)) return res.json(b); if (typeof b === 'string' && !out.has('content-type')) out.set('content-type', 'text/html; charset=utf-8'); return res.end(b); },
        redirect(a, b) { const [code, loc] = typeof a === 'number' ? [a, b] : [307, a]; res.statusCode = code; out.set('location', loc); return res.end(); },
        write(c) { (res._chunks ||= []).push(Buffer.from(c)); return true; },
        end(b) {
          if (done) return res; done = true; res.headersSent = true;
          if (b !== undefined && b !== null) res.write(typeof b === 'string' ? b : Buffer.from(b));
          const data = res._chunks ? Buffer.concat(res._chunks) : null, noBody = [204, 304].includes(res.statusCode) || request.method === 'HEAD';
          resolve(new Response(noBody ? null : data, { status: res.statusCode, headers: out })); return res;
        },
      };
      Promise.resolve(handler(req, res)).then(() => { if (!done) res.end(); }).catch(e => {
        console.error('handler failed:', String(e && e.message || e), e); if (!done) { done = true; resolve(new Response(JSON.stringify({ error: 'Server error' }), { status: 500, headers: { 'content-type': 'application/json' } })); } else reject(e);
      });
    });
  };
}
