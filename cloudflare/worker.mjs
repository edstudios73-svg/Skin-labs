// Skin Lab on Cloudflare Workers. The static shop is served from the assets in dist/ (wrangler.toml);
// requests that match no file land here and run the same api/*.js handlers used before.
// Two jobs need the "sharp" image library, which can't run on Workers: building print packages
// (/api/production) and processing a skin photo the admin uploads (POST /api/skins). Those are passed
// to the Netlify copy of the backend (IMAGE_HELPER), which shares the same Supabase storage.
import { run } from '../api/_http.js';
import admin from '../api/admin.js';
import art from '../api/art.js';
import catalog from '../api/catalog.js';
import o from '../api/o.js';
import order from '../api/order.js';
import pay from '../api/pay.js';
import paystack from '../api/paystack.js';
import pub from '../api/public.js';
import submit from '../api/submit.js';
import subscribe from '../api/subscribe.js';
import templates from '../api/templates.js';

const ip = (context, headers) => headers['cf-connecting-ip'] || '';
const H = { admin, art, catalog, o, order, pay, paystack, moolre: paystack, public: pub, submit, subscribe, templates };
const api = Object.fromEntries(Object.entries(H).map(([k, h]) => [k, run(h, undefined, ip)]));
const skins = extra => run(catalog, () => extra, ip);
const GH = 'https://raw.githubusercontent.com/edstudios73-svg/Skin-labs/main';

async function helper(request, env) {   // forward to the Netlify functions, keeping method, headers and body
  const u = new URL(request.url), to = new URL(u.pathname + u.search, env.IMAGE_HELPER);
  const h = new Headers(request.headers); h.set('x-forwarded-host', u.host); h.delete('host');
  return fetch(to, { method: request.method, headers: h, body: ['GET', 'HEAD'].includes(request.method) ? undefined : request.body, redirect: 'manual' });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url), p = url.pathname; let m;
    if ((m = /^\/print\/(packs|singles)\/(.+)$/.exec(p))) return Response.redirect(`${GH}/print/${m[1]}/${m[2]}`, 302);
    if (/^\/api\/production\/?$/.test(p)) return helper(request, env);
    if ((m = /^\/api\/([a-z]+)\/?$/.exec(p))) {
      const name = m[1];
      if (name === 'skins' || (name === 'catalog' && url.searchParams.get('kind') === 'skins')) {
        if (request.method === 'POST') return helper(request, env);
        return skins({ kind: 'skins' })(request, ctx);
      }
      if (api[name]) return api[name](request, ctx);
    }
    if ((m = /^\/skins\/(sk-[^/]+)$/.exec(p))) return skins({ kind: 'skins', f: decodeURIComponent(m[1]) })(request, ctx);
    if ((m = /^\/print\/skins\/(sk-[^/]+)$/.exec(p))) return skins({ kind: 'skins', f: 'print/skins/' + decodeURIComponent(m[1]) })(request, ctx);
    if ((m = /^\/o\/([^/]+)\/?$/.exec(p))) return run(o, () => ({ id: decodeURIComponent(m[1]) }), ip)(request, ctx);
    return env.ASSETS.fetch(request);   // unknown path: the assets' own 404 handling
  },
};
