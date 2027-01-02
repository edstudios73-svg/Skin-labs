// Skin Lab on Cloudflare Workers. The static shop is served from the assets in dist/ (wrangler.toml);
// requests that match no file land here and run the same api/*.js handlers used before.
// Two jobs need the "sharp" image library, which can't run on Workers: building print packages
// (/api/production) and processing a skin photo the admin uploads (POST /api/skins add). Those are passed
// to the Netlify copy of the backend (IMAGE_HELPER), which shares the same Supabase storage.
import { run } from '../api/_http.js';
import { loadDoc, saveDoc } from '../api/_lib.js';
import admin from '../api/admin.js';
import art from '../api/art.js';
import catalog from '../api/catalog.js';
import o from '../api/o.js';
import order from '../api/order.js';
import pay from '../api/pay.js';
import paystack from '../api/paystack.js';
import moolre from '../api/moolre.js';
import pub from '../api/public.js';
import submit from '../api/submit.js';
import subscribe from '../api/subscribe.js';
import templates from '../api/templates.js';
import testimony from '../api/testimony.js';
import capture from '../api/capture.js';
import production from '../api/production.js';

const ip = (context, headers) => headers['cf-connecting-ip'] || '';
const H = { admin, art, capture, catalog, o, order, pay, paystack, moolre, public: pub, submit, subscribe, templates, testimony, production };
const api = Object.fromEntries(Object.entries(H).map(([k, h]) => [k, run(h, undefined, ip)]));
const skins = extra => run(catalog, () => extra, ip);
const GH = 'https://raw.githubusercontent.com/edstudios73-svg/Skin-labs/main';
// The free Workers plan allows 50 outgoing requests per visit. Reads that touch many stored files
// (e.g. the admin skins list: one request per skin) can pass that, so a failed GET is answered by
// IMAGE_HELPER instead (same code, same Supabase storage, no such limit). Writes are never retried.
const withFallback = (h, env) => async (request, ctx) => {
  const r = await h(request, ctx);
  if (r.status >= 500 && ['GET', 'HEAD'].includes(request.method) && env.IMAGE_HELPER) {
    const f = await helper(request, env).catch(() => null);
    if (f && f.status < 500) { const out = new Response(f.body, f); out.headers.set('x-served-by', 'helper'); return out; }
  }
  return r;
};

// Edge cache for the public read endpoints. The handlers already say what may be shared
// (Cache-Control: public, s-maxage=N, stale-while-revalidate=M), as the Vercel CDN used to honour.
// Here: fresh for s-maxage, then served instantly from cache while a refresh runs in the background,
// for up to a day. Logged-in (admin/printer) requests and anything not marked public are never cached.
const STALE_MAX = 86400;
function cacheable(request) {
  if (request.method !== 'GET') return false;
  const u = new URL(request.url);
  return !u.searchParams.has('key') && !request.headers.get('x-admin-key') && !request.headers.get('authorization') && !request.headers.get('cookie')?.includes('sl_');
}
const smax = r => { const cc = r.headers.get('cache-control') || ''; const m = /s-maxage=(\d+)/.exec(cc); return /public/.test(cc) && m ? +m[1] : 0; };
async function store(cache, key, r, ctx) {
  const s = smax(r); if (r.status !== 200 || !s) return r;
  const copy = new Response(r.clone().body, r); copy.headers.set('x-sl-stored', String(Date.now())); copy.headers.set('x-sl-smax', String(s));
  copy.headers.set('cache-control', `public, max-age=${s + STALE_MAX}`);
  ctx.waitUntil(cache.put(key, copy).catch(() => {}));
  return r;
}
const edge = (h) => async (request, env, ctx) => {
  if (!cacheable(request) || typeof caches === 'undefined') return h(request, env, ctx);
  const cache = caches.default, key = new Request(new URL(request.url).toString(), { method: 'GET' });
  const hit = await cache.match(key).catch(() => null);
  if (hit) {
    const age = (Date.now() - +hit.headers.get('x-sl-stored')) / 1000, fresh = age < +hit.headers.get('x-sl-smax');
    if (!fresh) ctx.waitUntil(Promise.resolve(h(key.clone(), env, ctx)).then(r => store(cache, key, r, ctx)).catch(() => {}));
    const out = new Response(hit.body, hit); out.headers.set('cache-control', 'public, max-age=0, must-revalidate');
    out.headers.set('x-edge-cache', fresh ? 'HIT' : 'STALE'); out.headers.delete('x-sl-stored'); out.headers.delete('x-sl-smax');
    return out;
  }
  return store(cache, key, await h(request, env, ctx), ctx);
};

async function helper(request, env) {   // forward to the Netlify functions, keeping method, headers and body
  const u = new URL(request.url), to = new URL(u.pathname + u.search, env.IMAGE_HELPER);
  const h = new Headers(request.headers); h.set('x-forwarded-host', u.host); h.delete('host');
  return fetch(to, { method: request.method, headers: h, body: ['GET', 'HEAD'].includes(request.method) ? undefined : request.body, redirect: 'manual' });
}

const routes = async (request, env, ctx) => {
    const url = new URL(request.url), p = url.pathname; let m;
    if ((m = /^\/print\/(packs|singles)\/(.+)$/.exec(p))) return Response.redirect(`${GH}/print/${m[1]}/${m[2]}`, 302);
    if (/^\/api\/production\/?$/.test(p)) {
      // generate needs sharp (Netlify helper); everything else runs here so Print Production
      // keeps working when the helper is over quota
      if (request.method === 'POST') {
        const raw = await request.text().catch(() => '');
        let b = {}; try { b = JSON.parse(raw); } catch (e) {}
        if (b && b.a === 'generate') {
          const fresh = new Request(request, { body: raw, headers: request.headers, method: 'POST', duplex: 'half' });
          return helper(fresh, env);
        }
        const fresh = new Request(request, { body: raw, headers: request.headers, method: 'POST', duplex: 'half' });
        return api.production(fresh, ctx);
      }
      return api.production(request, ctx);
    }
    if ((m = /^\/api\/([a-z]+)\/?$/.exec(p))) {
      const name = m[1];
      if (name === 'skins' || (name === 'catalog' && url.searchParams.get('kind') === 'skins')) {
        // Only making a skin's pictures needs sharp (adding one, or changing how it fits): that goes to the helper.
        // The list, publish, rename and delete run here (one index file, see api/_skins.js).
        if (request.method === 'POST') {
          const raw = await request.text().catch(() => '');
          let b = {}; try { b = JSON.parse(raw); } catch (e) {}
          if (['list', 'publish', 'unpublish', 'rename', 'delete', 'add-client', 'add-tag', 'rename-tag', 'del-tag', 'reindex', 'home-featured'].includes(b.a) || (b.a === 'update' && b.fit === undefined)) {
            // no image work needed: run it here, save the helper quota for actual uploads
            const fresh = new Request(request, { body: raw, headers: request.headers, method: 'POST', duplex: 'half' });
            return skins({ kind: 'skins' })(fresh, ctx);
          }
          if (['list', 'publish', 'unpublish', 'rename', 'delete', 'add-client', 'add-tag', 'rename-tag', 'del-tag', 'reindex', 'home-featured'].includes(b.a) || (b.a === 'update' && b.fit === undefined)) {
            const freshLocal = new Request(request, { body: raw, headers: request.headers, method: 'POST', duplex: 'half' });
            return skins({ kind: 'skins' })(freshLocal, ctx);
          }
          if (b.a === 'add' || (b.a === 'update' && b.fit !== undefined)) {
            let r = null, lastErr = '';
            for (let t = 0; t < 3 && !r; t++) {
              if (t) await new Promise(res => setTimeout(res, 800 * t));
              // a fresh Request each attempt: a body stream can only be read once
              const fresh = new Request(request, { body: raw, headers: request.headers, method: 'POST', duplex: 'half' });
              r = await helper(fresh, env).catch(e => { lastErr = e && e.message || 'helper unreachable'; return null; });
              if (r && (r.status === 429 || r.status >= 500)) { lastErr = 'helper ' + r.status; r = null; }
            }
            if (r) return r;
            return Response.json({ error: 'The picture service is busy right now (' + (lastErr || 'unreachable') + '). Wait a minute and try again — your other work is safe.' }, { status: 503 });
          }
          // pass the re-read body through to skins as a fresh request too
          const freshAll = new Request(request, { body: raw, headers: request.headers, method: 'POST', duplex: 'half' });
          return skins({ kind: 'skins' })(freshAll, ctx);
        }
        return skins({ kind: 'skins' })(request, ctx);
      }
      if (api[name]) return withFallback(api[name], env)(request, ctx);
    }
    if ((m = /^\/skins\/(sk-[^/]+)$/.exec(p))) return skins({ kind: 'skins', f: decodeURIComponent(m[1]) })(request, ctx);
    if ((m = /^\/print\/skins\/(sk-[^/]+)$/.exec(p))) return skins({ kind: 'skins', f: 'print/skins/' + decodeURIComponent(m[1]) })(request, ctx);
    if ((m = /^\/o\/([^/]+)\/?$/.exec(p))) return withFallback(run(o, () => ({ id: decodeURIComponent(m[1]) }), ip), env)(request, ctx);
    return env.ASSETS.fetch(request);   // unknown path: the assets' own 404 handling
};
const cachedRoutes = edge(routes);

// Admin-uploaded skin pictures (/skins/sk-…) live in Supabase Storage. Rather than redirecting every
// visitor there, the worker fetches each file once and keeps it in Cloudflare's cache near the visitor.
// A re-rendered skin (same file name) shows within a day; browsers keep their copy for an hour.
const SKIN_FILE = /^\/skins\/(sk-[a-z0-9-]{3,60}(?:-s)?\.(?:webp|avif|jpg))$/;
async function skinFile(request, env, ctx, f) {
  const cache = caches.default, key = new Request(new URL(request.url).origin + '/skins/' + f);
  const hit = await cache.match(key).catch(() => null); if (hit) return hit;
  const r = await fetch(`${env.SUPABASE_URL}/storage/v1/object/public/blob/skins/${f}`);
  if (!r.ok) return new Response('Not found', { status: 404, headers: { 'cache-control': 'public, max-age=60' } });
  const type = f.endsWith('.avif') ? 'image/avif' : f.endsWith('.webp') ? 'image/webp' : 'image/jpeg';
  const out = new Response(r.body, { headers: { 'content-type': type, 'cache-control': 'public, max-age=3600', 'cdn-cache-control': 'max-age=86400', 'x-content-type-options': 'nosniff' } });
  ctx.waitUntil(cache.put(key, new Response(out.clone().body, { headers: { 'content-type': type, 'cache-control': 'public, max-age=86400' } })).catch(() => {}));
  return out;
}

// Auto-deploy: if GitHub main has a commit that isn't live yet, start a Cloudflare build through the
// deploy hook (secret DEPLOY_HOOK). The live commit is dist/version.txt, written by the build script.
// Attempts are recorded in storage (settings/autodeploy): one try per 20 minutes for the same commit,
// at most 3 tries, so a commit whose build fails doesn't burn build minutes; a new commit starts fresh.
async function autoDeploy(env) {
  if (!env.DEPLOY_HOOK) return;
  const live = (await (await env.ASSETS.fetch('https://assets.local/version.txt')).text()).trim();
  const refs = await (await fetch('https://github.com/edstudios73-svg/Skin-labs.git/info/refs?service=git-upload-pack', { headers: { 'user-agent': 'skin-labs-autodeploy' } })).text();
  const m = /([0-9a-f]{40}) refs\/heads\/main\b/.exec(refs); if (!m) return;
  const head = m[1]; if (head === live) return;
  const last = (await loadDoc('settings/autodeploy').catch(() => null)) || {};
  const tries = last.head === head ? (last.tries || 0) : 0;
  if (tries >= 3 || (last.head === head && Date.now() - (last.at || 0) < 20 * 60e3)) return;
  await saveDoc('settings/autodeploy', { head, at: Date.now(), tries: tries + 1 });
  const r = await fetch(`https://api.cloudflare.com/client/v4/workers/builds/deploy_hooks/${env.DEPLOY_HOOK}`, { method: 'POST' });
  console.log('auto-deploy', head.slice(0, 7), 'live', live.slice(0, 7), 'try', tries + 1, 'hook', r.status);
}

// Capture photos live for exactly 72 hours after submission, then everything is deleted.
async function captureCleanup(env) {
  const { loadDocs, loadDoc, saveDoc } = await import('../api/_lib.js');
  const { del, delPrivate } = await import('../api/_blob.js');
  const now = Date.now();
  for (const c of await loadDocs('capture/')) {
    if (c.status !== 'submitted' || !(c.expires_at <= now)) continue;
    for (const url of Object.values(c.photo_urls || {})) { const m = String(url).match(/storage\/v1\/object\/public\/blob\/(.+)$/); if (m) await del(decodeURIComponent(m[1])).catch(() => {}); }
    await delPrivate('capture/' + c.id + '.json').catch(() => {});
    await saveDoc('capture/' + c.id, { ...c, status: 'deleted', photo_urls: {}, deletedAt: now }).catch(() => {});
  }
}

// Production print files (private bucket) live for 7 days after the job is done, then they are
// deleted to save storage. The General Admin can extend the deadline from Print Production.
async function productionCleanup(env) {
  const { loadDocs, loadDoc, saveDoc } = await import('../api/_lib.js');
  const { delPrivateFolder } = await import('../api/_blob.js');
  const now = Date.now(), WEEK = 7 * 86400e3;
  for (const j of await loadDocs('production/')) {
    if (!j || !j.id || j.filesDeleted) continue;
    const doneAt = j.extendUntil || (j.stage === 'dispatch' || j.stage === 'completed' ? (j.log && j.log.length ? j.log[j.log.length - 1].at : 0) : 0);
    if (!doneAt || now - doneAt < WEEK) continue;
    const n = await delPrivateFolder('production/' + j.id).catch(() => 0);
    await saveDoc('production/' + j.id, { ...j, files: [], filesDeleted: now, filesDeletedNote: (n || 0) + ' print files auto-deleted after 7 days (extend from Print Production)' }).catch(() => {});
  }
}

export default {
  fetch(request, env, ctx) {
    const p = new URL(request.url).pathname; let m;
    if (request.method === 'GET' && (m = SKIN_FILE.exec(p))) return skinFile(request, env, ctx, m[1]);   // own cache, see skinFile
    // static files are served by Cloudflare before the worker runs; everything else comes here
    return /^\/(api|o|skins|print\/skins)\//.test(p) || /^\/api\/[a-z]+$/.test(p) ? cachedRoutes(request, env, ctx) : routes(request, env, ctx);
  },
  // Every minute: auto-deploy check. Every 5 minutes: keep the Netlify helper warm and the shared caches filled.
  async scheduled(event, env, ctx) {
    await autoDeploy(env).catch(e => console.error('auto-deploy check', String(e && e.message || e)));
    if (new Date(event.scheduledTime).getUTCMinutes() % 5) return;
    const base = env.SITE_URL || 'https://shop.baidencreatives.org';
    if (new Date(event.scheduledTime).getUTCMinutes() % 15 === 0) await captureCleanup(env).catch(e => console.error('capture cleanup', String(e && e.message || e)));
    if (new Date(event.scheduledTime).getUTCMinutes() % 15 === 0) await productionCleanup(env).catch(e => console.error('production cleanup', String(e && e.message || e)));
    await Promise.allSettled(['/api/skins/', '/api/catalog/', '/api/public/?a=popular', '/api/public/?a=reviews']
      .map(p => cachedRoutes(new Request(base + p), env, ctx).then(r => r.arrayBuffer())));
  },
};
