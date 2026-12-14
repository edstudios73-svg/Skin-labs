import { readFileSync } from 'node:fs';
import { getStore } from '@netlify/blobs';
// Private keys live in this site's Netlify Blobs store ("config" / "secrets"), which only this site's functions can read.
// A direct upload may bundle netlify/lib/secrets.json (never in git, never served); it is copied into the store
// so later deploys built from GitHub keep working. Netlify environment variables always win.
const KEYS = ['SUPABASE_SERVICE_ROLE_KEY', 'MOOLRE_KEY', 'MOOLRE_PUBKEY', 'VAPID_PRIVATE', 'ADMIN_KEY', 'PAYMENTS_KEY', 'PRINTER_KEY'];
let bundled = null;
for (const f of [`${process.cwd()}/netlify/lib/secrets.json`, '/var/task/netlify/lib/secrets.json']) {
  try { bundled = JSON.parse(readFileSync(f, 'utf8')); break; } catch (e) {}
}
const fill = s => { for (const [k, v] of Object.entries(s || {})) if (!process.env[k] && typeof v === 'string') process.env[k] = v; };
let ready = null;
function loadSecrets() {
  if (ready) return ready;
  ready = (async () => {
    fill(bundled);
    if (KEYS.every(k => process.env[k]) && !bundled) return;
    try {
      const store = getStore('config');
      if (bundled) {
        const cur = await store.get('secrets', { type: 'json' }).catch(() => null);
        if (JSON.stringify(cur) !== JSON.stringify(bundled)) await store.setJSON('secrets', bundled);
      } else fill(await store.get('secrets', { type: 'json' }));
    } catch (e) { console.error('secrets store', e?.message); ready = null; }
  })();
  return ready;
}
import { run as base } from '../../api/_http.js';
// Each netlify/functions/<name>.mjs file wraps one handler with run().
export const run = (handler, extra) => base(handler, extra, undefined, loadSecrets);
