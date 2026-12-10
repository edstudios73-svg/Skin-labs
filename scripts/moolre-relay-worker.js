// Cloudflare Worker: relays Skin Lab's Moolre calls, because Moolre refuses Netlify's (Amazon) servers.
// Paste this into Cloudflare → Workers & Pages → Create → Worker, then Deploy.
// Only Moolre's payment paths are forwarded, and only with the caller's own Moolre key headers.
const ALLOWED = /^\/(embed\/link|open\/transact\/(status|transfer|validate)|open\/account\/status)$/;
export default {
  async fetch(req) {
    const path = new URL(req.url).pathname.replace(/^\/moolre-relay/, '');
    if (req.method !== 'POST' || !ALLOWED.test(path)) return new Response('Not found', { status: 404 });
    const h = new Headers({ 'Content-Type': 'application/json' });
    for (const k of ['X-API-USER', 'X-API-PUBKEY', 'X-API-KEY']) { const v = req.headers.get(k); if (v) h.set(k, v); }
    if (!h.get('X-API-USER')) return new Response('{"relay":"no X-API-USER header"}', { status: 400 });
    const r = await fetch('https://api.moolre.com' + path, { method: 'POST', headers: h, body: await req.text() });
    return new Response(await r.text(), { status: r.status, headers: { 'content-type': r.headers.get('content-type') || 'application/json', 'cache-control': 'no-store' } });
  },
};
