// Cuts the one sticker each homepage hero card shows out of its sticker sheet (atlas/<pack>.avif|webp)
// into atlas/hero/<pack>-<x>-<y>.avif|webp, so the homepage loads ~15 small pictures instead of
// ~15 whole sheets (about 1.9 MB). Mirrors heroCategoryCards() in the app bundle; any card without
// a cut-out falls back to the whole sheet, so this only needs re-running when the hero picks change.
// Run: node scripts/hero-thumbs.mjs
import { readFileSync, readdirSync, mkdirSync, existsSync } from 'node:fs';
import sharp from 'sharp';
const dataFile = readdirSync('.').find(f => /^data\.[0-9a-f]{8}\.js$/.test(f));
const window = {}; new Function('window', readFileSync(dataFile, 'utf8'))(window);
const D = window.SL, PK = Object.fromEntries(D.packs.map(p => [p.id, p]));
const REPICK = { mix: -1, marvel: 1, programmers: 1, football: 1 };
mkdirSync('atlas/hero', { recursive: true });
let made = 0;
for (const c of D.cats) {
  if (c.free) continue;
  let pid = c.packs.find(id => PK[id] && !PK[id].free);
  if (c.id === 'mix' && PK['mx2-campus-mix']) pid = 'mx2-campus-mix';
  if (c.id === 'marvel' && PK['m4-spidey-pop']) pid = 'm4-spidey-pop';
  if (!pid) continue;
  const pk = PK[pid], rk = REPICK[c.id], idx = rk === undefined ? 0 : (rk < 0 ? pk.items.length - 1 : rk);
  const it = pk.items[Math.min(idx, pk.items.length - 1)]; if (!it || it[5]) continue;
  for (const ext of ['avif', 'webp']) {
    const src = `atlas/${pk.id}.${ext}`, out = `atlas/hero/${pk.id}-${it[1]}-${it[2]}.${ext}`;
    if (!existsSync(src)) continue;
    const meta = await sharp(src).metadata(), k = meta.width / pk.aw;   // sheet file may be stored smaller than aw
    const box = { left: Math.round(it[1] * k), top: Math.round(it[2] * k), width: Math.round(it[3] * k), height: Math.round(it[4] * k) };
    let im = sharp(src).extract(box).resize({ width: 360, height: 360, fit: 'inside', withoutEnlargement: true });
    im = ext === 'avif' ? im.avif({ quality: 55 }) : im.webp({ quality: 80 });
    await im.toFile(out); made++;
  }
}
console.log('hero cut-outs:', made);
