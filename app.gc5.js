
(() => {
const WA = '233508818758', IG = 'skin_labs26', TT = 'skin_labs26', PRICE = 3, CUR = 'GH₵', SITE = 'https://shop.baidencreatives.org/';
const D = window.SL, $ = s => document.querySelector(s), app = $('#app');
const framed = (() => { try { return window.top !== window; } catch (e) { return true; } })();
const base = framed ? SITE : location.origin + location.pathname;
const PK = {}, CAT = {}, CODE = {};
D.cats.forEach(c => CAT[c.id] = c);
const KEEP = new Set(['GTA', 'COD', 'AI', 'JDM', 'II', 'III', 'I', 'Y2K']);
const nice = s => s.split(' ').map(w => KEEP.has(w) ? w : w === '&' ? '&' : w.charAt(0) + w.slice(1).toLowerCase()).join(' ');
D.packs.forEach(p => { p.nice = nice(p.name); PK[p.id] = p; p.items.forEach(it => { if (!CODE[it[0]]) CODE[it[0]] = { p, it }; }); });
// ---------- shop drops: packs added in /admin, loaded live (no rebuild needed) ----------
function addDrops(cat) { if (!cat || !Array.isArray(cat.packs)) return 0; let n = 0;
  for (const d of [...cat.packs].reverse()) { if (PK[d.id] || !d.items || !d.items.length || !CAT[d.cat]) continue;
    const items = d.items.map(s => [s.code, 0, 0, s.w, s.h, s.small || s.url, s.url]);
    const p = { id: d.id, cat: d.cat, name: String(d.name).toUpperCase(), tag: d.tag || 'fresh from the shop', bg: d.bg || '#111111', fg: '#ffffff', aw: 1, ah: 1, items, drop: 1, new: 1,
      size: 'A4', price: 60, p5: 30, a5: items.slice(0, 14).map(i => i[0]), sheet: d.sheet || items[0][6], sw: d.sw || 1000, sh: d.sh || 1414, sw5: d.sw || 1000, sh5: d.sh || 1414 };
    p.nice = typeof nice === 'function' ? nice(p.name) : d.name; PK[p.id] = p; D.packs.push(p); items.forEach(it => { if (!CODE[it[0]]) CODE[it[0]] = { p, it }; }); CAT[d.cat].packs.unshift(p.id); n++; }
  return n; }
const sh = (id, dir) => { if (String(id).startsWith('skin:')) return `skins/${String(id).slice(5)}-s.${IX}`; if (String(id).startsWith('decal:')) return `decals/${String(id).slice(6)}-s.${IX}`; const p = PK[String(id).replace(/-a5$/, '')]; return p && p.drop ? p.sheet : `${dir}/${id}.${IX}`; };
try { addDrops(JSON.parse(localStorage.getItem('sl-drops') || 'null')); } catch (e) {}
// ---------- free sticker with every order (one per order) ----------
let FREE = []; let freePick = (() => { try { return JSON.parse(localStorage.getItem('sl-free')) || ''; } catch (e) { return ''; } })();
function addFree(f) { if (!f || !Array.isArray(f.stickers) || PK['free-stickers']) return;
  const items = f.stickers.map(x => [x.code, 0, 0, x.w, x.h, `free/${x.code}-s.webp`, `free/${x.code}.webp`]);
  const p = { id: 'free-stickers', cat: '', name: 'FREE STICKERS', nice: 'Free sticker', tag: 'one free with every order', bg: '#0a0a0a', fg: '#5ef2e6', aw: 1, ah: 1, items, drop: 1, free: 1, price: 0 };
  PK[p.id] = p; items.forEach(it => { CODE[it[0]] = { p, it }; }); FREE = f.stickers; if (freePick && !CODE[freePick]) freePick = ''; }
const isFree = c => String(c).startsWith('XQV-');
try { addFree(JSON.parse(localStorage.getItem('sl-free-cat') || 'null')); } catch (e) {}
const total = Object.keys(CODE).length;
const light = hex => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 150; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const waIcon = '<svg class="wa-i"><use href="#wa"/></svg>';
function spr(p, it, box, extra = '') {
  const [, x, y, w, h] = it, s = box / Math.max(w, h);
  if (it[5]) return `<span class="s" style="display:block;width:${w * s}px;height:${h * s}px;background:url('${it[5]}') center/contain no-repeat;${extra}"></span>`;
  return `<span class="s" style="display:block;width:${w * s}px;height:${h * s}px;background:url(atlas/${p.id}.${IX}) ${-x * s}px ${-y * s}px/${p.aw * s}px ${p.ah * s}px no-repeat;${extra}"></span>`;
}
const store = { get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };

// ---------- cart: packs { packId: qty } + singles { code: qty } ----------
let cart = {}, packs = {};
const old = store.get('sl-sel', null); if (Array.isArray(old)) old.forEach(c => cart[c] = 1);
Object.assign(cart, store.get('sl-cart', {})); Object.assign(packs, store.get('sl-packs', {}));
Object.keys(cart).forEach(c => { if (!CODE[c] || !(cart[c] > 0)) delete cart[c]; });
// a pack in the cart: "<id>" is the big sheet (A4, or the A3 pick & mix), "<id>~5" the small A5 sheet
const SZ = { A3: 'A3 pick & mix', A4: 'A4 big sheet', A5: 'A5 small sheet', XL: 'XL lid centrepiece', S: 'Laptop skin', M: 'Laptop skin', L: 'Laptop skin', C: 'Laptop skin', Keyboard: 'Keyboard skin', Trackpad: 'Trackpad skin', Decal: 'Laptop Art', Art: 'Laptop Art' };
// laptop skins: priced by size (change the numbers here)
const SKINP = { S: { name: 'Small', fit: 'up to 13.3″', price: 70 }, M: { name: 'Medium', fit: '14″ – 15.6″', price: 80 }, L: { name: 'Large', fit: '16″ – 17.3″', price: 90 }, C: { name: 'Custom', fit: 'full wrap or your own picture', price: 120 } };
const skinFor = inch => !inch ? 'M' : inch <= 13.5 ? 'S' : inch <= 15.7 ? 'M' : 'L';
function pkOf(k) { const ks = String(k);
  if (/^(kb|tp|ms)~/.test(ks)) { const [t, id] = ks.split('~'), sk = SKIN[id]; if (!sk) return null;
    return { k, id, skin: 1, kind: t, p: { nice: `${sk[1]} ${t === 'kb' ? 'keyboard' : 'trackpad'} skin`, bg: '#111' }, a5: false, size: t === 'kb' ? 'Keyboard' : 'Trackpad', price: XP[t === 'ms' ? 'tp' : t], n: 0, img: 'skin:' + id, label: `${sk[1]} · ${t === 'kb' ? 'keyboard' : 'trackpad'} skin`, fit: t === 'kb' ? 'keyboard area & palm rest' : 'the touchpad on your laptop' }; }
  if (/^dc~/.test(ks)) { const [, id, c] = ks.split('~'), d = DEC[id]; if (!d) return null;
    return { k, id, decal: 1, p: { nice: d[1], bg: '#ececee' }, a5: false, size: 'Art', price: XP.decal, n: 0, img: 'decal:' + id, label: `${d[1]} · Laptop Art (${c === 'w' ? 'white' : 'black'})`, fit: DKIND[d[2]] }; }
  if (ks.startsWith('skin~')) { const [, id, z] = String(k).split('~'), sk = SKIN[id], t = SKINP[z]; if (!sk || !t) return null;
    return { k, id, skin: 1, p: { nice: `${sk[1]} skin`, bg: '#111' }, a5: false, size: z, price: t.price, n: 0, img: 'skin:' + id, label: `${sk[1]} skin · for ${t.fit} laptops`, fit: t.fit }; }
  const [id, s5] = String(k).split('~'), p = PK[id]; if (!p) return null; const a5 = s5 === '5' && !!p.a5;
  const size = a5 ? 'A5' : p.size || 'A4';
  return { k, id, p, a5, size, price: a5 ? p.p5 : p.price, n: a5 ? p.a5.length : p.items.length, img: a5 ? id + '-a5' : id, label: `${p.nice} · ${SZ[size]}` }; }
Object.keys(packs).forEach(k => { if (!(packs[k] > 0) || (!/^(skin|kb|tp|ms|dc)~/.test(String(k)) && !pkOf(k))) delete packs[k]; });   // skins are checked once the skin list is loaded
const prunePacks = () => Object.keys(packs).forEach(k => { if (!pkOf(k)) delete packs[k]; });
// online payment (Moolre): on once the shop adds its key; asked once per visit
let PAY = false; fetch('/api/pay/').then(r => r.json()).then(j => { PAY = !!j.enabled; }).catch(() => {});
let who = store.get('sl-who', { name: '', loc: '', note: '' });
const saveCart = () => { store.set('sl-cart', cart); store.set('sl-packs', packs); };
const nSingles = () => Object.values(cart).reduce((a, b) => a + b, 0);
const nPacks = () => Object.values(packs).reduce((a, b) => a + b, 0);
function fromV3Design(d) {
  if(!d||d.v!==3)return d;
  const laptop= d.name||d.laptop||'Laptop design';
  return {...d,v:3,name:laptop,laptop,li:d.li,scr:d.scr,col:d.col,skin:{lid:'',kb:'',bot:'',pad:'',...(d.skin||{})},skinSize:d.skinSize,artT:d.artT||{},items:{lid:[],kb:[],bot:[],...(d.items||{})}};
}
function designKey(d) {
  const x=fromV3Design(d); if(!x)return '';
  const items=Object.fromEntries(Object.keys(x.items||{}).sort().map(k=>[k,(x.items[k]||[]).map(o=>[o.c,+o.s||0,+o.r||0,+o.x||0,+o.y||0]).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)))]));
  return JSON.stringify({lap:x.laptop||x.name||(x.lap?`${x.lap.b||''} ${x.lap.m||''}`:'')||'',pad:x.pad||'',col:x.col||'',name:String(x.packName||'').trim().toLowerCase(),items,skin:x.skin||{},skinSize:x.skinSize||'',artT:x.artT||{}});
}
function cleanDesigns() {
  const saved = store.get('sl-designs', []), designs = Array.isArray(saved) ? saved.filter(x => x && typeof x.id === 'string' && x.d && (x.d.v === 3 || x.d.lap) && x.d.items) : [];
  const legacy = store.get('sl-dsg', null);
  if (!designs.length && legacy && (legacy.v === 3 || legacy.lap) && legacy.items) designs.push({ id: 'legacy', d: legacy });
  return designs.slice(0, 20);
}
const allDesigns = () => cleanDesigns().map(x => x.d);
function curDsg() { return allDesigns()[0] || null; }
const dsgSkins = d => d ? ['lid', 'kb', 'bot'].filter(k => (d.skin || {})[k]).length : 0;
const dsgPad = d => !!(d && d.skin && d.skin.pad);
// Single stickers print on their own sheet, so they start from MIN_SINGLES per order (waived when the order prints a skin)
const MIN_SINGLES = 25;
const singlesSub = () => nSingles() * PRICE + cleanDesigns().reduce((sum,x)=>sum+Object.values(x.d.items||{}).flat().filter(o=>!isFree(o.c)).length*Math.max(1,+x.q||1)*PRICE,0);
const singlesShort = () => { const ds = cleanDesigns(), st = singlesSub(); return st > 0 && st < MIN_SINGLES && !ds.some(x => dsgSkins(x.d) || dsgPad(x.d)) ? MIN_SINGLES - st : 0; };
const count = () => (nSingles()?1:0) + nPacks() + cleanDesigns().reduce((n,x)=>n+Math.max(1,+x.q||1),0);
const money = () => nSingles() * PRICE + Object.entries(packs).reduce((a, [k, q]) => { const o = pkOf(k); return a + (o ? q * o.price : 0); }, 0) + cleanDesigns().reduce((sum,x) => sum + dsgPrice(x.d) * Math.max(1,+x.q||1), 0);
const buzz = () => { try { navigator.vibrate && navigator.vibrate(12); } catch (e) {} };
function toggle(code) { if (cart[code]) delete cart[code]; else cart[code] = 1; buzz(); saveCart(); updBar(); }
function setQty(code, q) { if (q <= 0) delete cart[code]; else cart[code] = Math.min(q, 99); saveCart(); updBar(); }
function setPack(id, q) { if (q <= 0) delete packs[id]; else packs[id] = Math.min(q, 20); saveCart(); updBar(); }
const PIDX = id => D.packs.findIndex(p => p.id === id);
// packs inside order links: new links name the pack ("id" or "id~5"); links sent before Nov 2026 used a number from the old list
const pkFromLink = v => typeof v === 'number' ? (D.legacy || [])[v] || (D.packs[v] || {}).id : v;
// ---------- private order links ----------
// The order is locked with the shop's public key on the customer's phone. Only a phone that has been
// unlocked with the shop's private key (one-time #unlock- link) can read it; everyone else sees a notice.
const OWNER_PUB = 'BFoOJrRVsbKU6qy276X0IWWb2MobWw7SFghu_sEkAAnR9tekj9eD5RUsoaJZqPWby-beRpmfu-J-4caiCo91vtQ';
const b64u = { enc: u8 => { let s = ''; u8.forEach(b => s += String.fromCharCode(b)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); },
  dec: s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)) };
const ECDH = { name: 'ECDH', namedCurve: 'P-256' }, isOwner = () => !!store.get('sl-owner', null);
async function aesFrom(priv, pub) { const bits = await crypto.subtle.deriveBits({ name: 'ECDH', public: pub }, priv, 256);
  return crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', bits), 'AES-GCM', false, ['encrypt', 'decrypt']); }
async function sealOrder(o) {
  const eph = await crypto.subtle.generateKey(ECDH, true, ['deriveBits']), own = await crypto.subtle.importKey('raw', b64u.dec(OWNER_PUB), ECDH, false, []);
  const key = await aesFrom(eph.privateKey, own), iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(o))));
  const ep = new Uint8Array(await crypto.subtle.exportKey('raw', eph.publicKey)), all = new Uint8Array(77 + ct.length);
  all.set(ep); all.set(iv, 65); all.set(ct, 77); return b64u.enc(all);
}
const ownerJwk = d => { const r = b64u.dec(OWNER_PUB); return { kty: 'EC', crv: 'P-256', d, x: b64u.enc(r.slice(1, 33)), y: b64u.enc(r.slice(33, 65)), ext: true }; };
async function openSealed(s) {
  const all = b64u.dec(s), priv = await crypto.subtle.importKey('jwk', ownerJwk(store.get('sl-owner', '')), ECDH, false, ['deriveBits']);
  const key = await aesFrom(priv, await crypto.subtle.importKey('raw', all.slice(0, 65), ECDH, false, []));
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: all.slice(65, 77) }, key, all.slice(77))));
}
// ---------- order links you and the customer can both open ----------
// The order travels inside the link itself (after the #, which browsers never send to any server).
const zip = async (txt, how) => { const st = new Blob([txt]).stream().pipeThrough(new (how ? CompressionStream : DecompressionStream)('deflate-raw')); return new Uint8Array(await new Response(st).arrayBuffer()); };
async function packOrder(o) { const j = JSON.stringify(o);
  try { if (window.CompressionStream) return 'z' + b64u.enc(await zip(j, 1)); } catch (e) {}
  return 'j' + b64u.enc(new TextEncoder().encode(j)); }
async function unpackOrder(s) { const b = b64u.dec(s.slice(1));
  if (s[0] === 'z') return JSON.parse(new TextDecoder().decode(await zip(b, 0)));
  return JSON.parse(new TextDecoder().decode(b)); }
async function orderRef(s) { const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))), A = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  return 'SL-' + [...h.slice(0, 5)].map(b => A[b & 31]).join(''); }
async function sealedText(pk, items, noDsg = false) {
  try {     const designs = noDsg ? [] : allDesigns();
    const s = await packOrder({ n: who.name, l: who.loc, m: who.note, p: pk.map(([k, q]) => [k, q]), s: items, d: designs.length ? designs.map(dsgPack) : null, t: Date.now() });
    const ref = await orderRef(s); store.set('sl-orders', [{ ref, s, at: Date.now() }, ...store.get('sl-orders', []).filter(x => x.ref !== ref)].slice(0, 20));
    return orderText(pk, items, { link: base + '#v-' + s, ref }, noDsg ? [] : allDesigns()); }
  catch (e) {     return orderText(pk, items, null, allDesigns()); }
}
function orderText(pk, items, lk = null, dg = curDsg()) {
  const designList = Array.isArray(dg) ? dg : dg ? [dg] : [];
  let t = `🛒 *New order*\nHello Skin Lab, I'd like to order:\n`, i = 0, tot = 0;
  if (pk.length) { t += `\n*Sticker sheets*\n` + pk.map(([k, q]) => { const o = pkOf(k); tot += q * o.price; return `${++i}. ${o.p.nice}, ${SZ[o.size]} (${o.n} stickers) x${q} = ${CUR}${q * o.price}`; }).join('\n') + '\n'; }
  if (items.length) { const n = items.reduce((a, [, q]) => a + q, 0); tot += n * PRICE;
    t += `\n*My own picks* (${CUR}${PRICE} each)\n` + items.map(([c, q]) => `${++i}. ${c} (${CODE[c].p.nice}) x${q} = ${CUR}${q * PRICE}`).join('\n') + '\n'; }
  if (designList.length) for (const [n,d] of designList.entries()) { t += `\n*Laptop design ${n + 1}*\n${dsgLine(d)}\n`; if (Object.values(d.skin || {}).some(Boolean)) t += `Please send me the price for this skin.\n`; }
  const hasCustomSkin = designList.some(d => Object.values(d.skin || {}).some(Boolean));
  t += `\n*Total: ${CUR}${tot}*${hasCustomSkin ? ' (stickers only, skin price on DM)' : ''}\n`;
  if (who.name) t += `\nName: ${who.name}`;
  if (who.loc) t += `\nLocation: ${who.loc}`;
  if (who.note) t += `\nNote: ${who.note}`;
  if (!lk) return lk === false ? t + `\n\nOrder SL-•••••\nSee the order with pictures and prices: ${SITE}#v-••••••` : t;
  return t + `\n\nOrder ${lk.ref}\nSee the order with pictures and prices: ${lk.link}`;
}
const waLink = t => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
function updBar() {
  const n = count(), np = nPacks(), ns = nSingles(), ds = allDesigns();
  $('#bar-n').textContent = n;
  const sk = Object.entries(packs).reduce((t, [k, q]) => t + (String(k).startsWith('skin~') ? q : 0), 0), nk = ds.reduce((t,d) => t + dsgSkins(d),0) + sk, dn=cleanDesigns().reduce((n,x)=>n+Math.max(1,+x.q||1),0); $('#bar-t').textContent = [np - sk ? `${np - sk} pack${np - sk > 1 ? 's' : ''}` : '', ns ? '1 singles sheet' : '', dn ? `${dn} laptop design${dn > 1 ? 's' : ''}` : '', freeCode() && count() ? '1 free' : '', nk ? `${nk} skin${nk > 1 ? 's' : ''}` : ''].filter(Boolean).join(' + ') + ' in your cart';
  $('#bar-p').textContent = priceTxt(money(), !!nk);
  $('#bar').classList.toggle('show', n > 0);
  for (const id of ['#t-bd', '#nv-bd']) { $(id).hidden = !n; $(id).textContent = n; }
  document.querySelectorAll('.grid .tile[data-c]').forEach(t => { const q = cart[t.dataset.c]; t.classList.toggle('sel', !!q); const k = t.querySelector('.chk'); if (k) k.textContent = q > 1 ? q : '✓'; });
  document.querySelectorAll('[data-packbtn]').forEach(b => { const q = packs[b.dataset.packbtn]; b.innerHTML = q ? `In your cart (${q}) · add one more` : `Add to cart, keep shopping`; });
  const go = $('#bar-go'); if (go) go.innerHTML = `Checkout`;
}
function toast(m) { const t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => t.hidden = true, 2000); }
async function copy(text) { try { await navigator.clipboard.writeText(text); toast('Order copied'); } catch (e) { toast('Could not copy. Long-press to select instead.'); } }
const closeSheets = () => { document.querySelectorAll('.sheet').forEach(s => s.hidden = true); $('#lb').hidden = true; };
document.querySelectorAll('.sheet').forEach(s => s.addEventListener('click', e => { if (e.target === s) s.hidden = true; }));

// WhatsApp-style preview of the exact message we will receive
const waFmt = t => esc(t).replace(/\*([^*\n]+)\*/g, '<b>$1</b>').replace(/(https?:\/\/\S+)/g, '<u>$1</u>').replace(/\n/g, '<br>');
// ---------- cart + checkout: the order goes straight to the Skin Lab admin (no long WhatsApp text) ----------
// skins have no price on the site: they are always "price on DM"
const priceTxt = t => `${CUR}${t}`;
const dsgRough = d => { const tx = (d && d.texture) || {}; let n = 0; if (Object.entries(tx).some(([k, v]) => v === 'rough' && k !== 'pad')) n += 15; if (d && d.skin && d.skin.bot) n += 15; return n; };
const dsgPrice = d => d ? Object.values(d.items || {}).flat().filter(o => !isFree(o.c)).length * PRICE + (['lid', 'kb', 'bot'].some(k => (d.skin || {})[k]) ? SKINP[d.skinSize || 'M'].price : 0) + (dsgPad(d) ? XP.tp : 0) + dsgRough(d) : 0;
// ---------- singles sheet: the single stickers a customer picks, laid out on the Skin Lab template ----------
const PICK_CM = 5.5;
const dsgFree = () => { return allDesigns().some(d => Object.values(d.items || {}).flat().some(o => isFree(o.c))) ? 'on-design' : ''; };
const freeCode = () => dsgFree() ? '' : (freePick && CODE[freePick] ? freePick : '');   // long side of each single sticker on the sheet
const stickerSrc = c => (CODE[c] && CODE[c].it[6]) || `hd/${c}.avif`;
const pickImg = c => new Promise(ok => { const i = new Image(); if (/^https?:/.test(stickerSrc(c))) i.crossOrigin = 'anonymous'; i.onload = () => ok({ im: i, sx: 0, sy: 0, sw: i.width, sh: i.height });
  i.onerror = () => { if (!CODE[c]) { ok(null); return; } const { p, it } = CODE[c], a = new Image(); a.onload = () => ok({ im: a, sx: it[1], sy: it[2], sw: it[3], sh: it[4] }); a.onerror = () => ok(null); a.src = `atlas/${p.id}.${IX}`; }; i.src = stickerSrc(c); });
function packSingles(list) {
  const angles=[0,15,-15,30,-30,45,-45,60,-60,75,-75,90],bounds=(w,h,a)=>{const r=a*Math.PI/180,c=Math.abs(Math.cos(r)),s=Math.abs(Math.sin(r));return{w:w*c+h*s,h:w*s+h*c};};
  const once=(src,W,H,sorted)=>{const margin=7,gap=4,x0=margin,y0=W*.15+margin,x1=W-margin,y1=H-11,free=[{x:x0,y:y0,w:x1-x0,h:y1-y0}],out=[],left=[];for(const it of sorted){let best=null;for(let i=0;i<free.length;i++)for(const a of angles){const f=free[i],b=bounds(it.w,it.h,a),w=b.w+gap,h=b.h+gap;if(w>f.w||h>f.h)continue;const score=Math.min(f.w-w,f.h-h)*1e4+Math.max(f.w-w,f.h-h)+Math.abs(a)*.01;if(!best||score<best.score)best={i,x:f.x,y:f.y,bw:b.w,bh:b.h,a,score,w,h};}if(!best){left.push(it);continue;}const f=free.splice(best.i,1)[0];out.push({...it,x:best.x,y:best.y,bw:best.bw,bh:best.bh,angle:best.a});const r={x:best.x+best.bw+gap,y:f.y,w:f.w-best.bw-gap,h:best.bh+gap},b={x:f.x,y:best.y+best.bh+gap,w:f.w,h:f.h-best.bh-gap};if(r.w>1&&r.h>1)free.push(r);if(b.w>1&&b.h>1)free.push(b);for(let i=free.length-1;i>=0;i--)for(let j=0;j<free.length;j++)if(i!==j){const a=free[i],b=free[j];if(a.x>=b.x&&a.y>=b.y&&a.x+a.w<=b.x+b.w&&a.y+a.h<=b.y+b.h){free.splice(i,1);break;}}}return{items:out,left};};
  const fit=(src,W,H)=>{const orders=[(a,b)=>b.w*b.h-a.w*a.h,(a,b)=>Math.max(b.w,b.h)-Math.max(a.w,a.h),(a,b)=>b.w-a.w,(a,b)=>b.h-a.h,(a,b)=>Math.min(b.w,b.h)-Math.min(a.w,a.h),(a,b)=>a.w*a.h-b.w*b.h];let best=null;for(const cmp of orders){const r=once(src,W,H,[...src].sort(cmp)),area=r.items.reduce((n,x)=>n+x.w*x.h,0);if(!best||r.items.length>best.items.length||r.items.length===best.items.length&&area>best.area)best={...r,area};if(!r.left.length)return r;}return best;};
  for(const [size,W,H]of[['A5',148,210],['A4',210,297],['A3',297,420]]){const r=fit(list,W,H);if(!r.left.length)return{size,W,H,items:r.items,pages:[{size,W,H,items:r.items}],scaled:false};}
  const pages=[];let pending=[...list],guard=0;while(pending.length&&guard++<=list.length){let chosen=null;for(const [size,W,H]of[['A5',148,210],['A4',210,297],['A3',297,420]]){const r=fit(pending,W,H);if(r.items.length){chosen={size,W,H,...r};break;}}if(!chosen)return null;chosen.items.forEach(o=>o.sheet=pages.length);pages.push(chosen);pending=chosen.left;}if(pending.length)return null;return{size:pages.length===1?pages[0].size:'Mixed',W:pages[0].W,H:pages[0].H,items:pages[0].items,pages,scaled:false};
}
let picksCache = { key: '', res: null }, qrImage;
function qrOnCanvas(ctx,x,y,size){return new Promise(resolve=>{if(!qrImage){qrImage=new Image();qrImage.src='/design/contact-qr.svg';}const draw=()=>{ctx.fillStyle='#fff';ctx.fillRect(x-2,y-2,size+4,size+4);ctx.drawImage(qrImage,x,y,size,size);resolve(true);};if(qrImage.complete&&qrImage.naturalWidth)draw();else{qrImage.onload=draw;qrImage.onerror=()=>resolve(false);}});}
async function singlesSheet(name) {
  const fc = freeCode(), entries = [...Object.entries(cart).filter(([c]) => CODE[c]), ...(fc && CODE[fc] ? [[fc, 1]] : [])], key = JSON.stringify(entries) + '|' + name + '|' + IX; if (!entries.length) return null;
  if (picksCache.key === key) return picksCache.res;
  const codes = entries.flatMap(([c, q]) => Array(Math.min(q, 30)).fill(c)), ims = {};
  await Promise.all([...new Set(codes)].map(c => pickImg(c).then(r => ims[c] = r)));
  const list = codes.filter(c => ims[c] || CODE[c]).map(c => { const r = ims[c], a = r ? r.sw / r.sh : CODE[c].it[3] / CODE[c].it[4], L = PICK_CM * 10; return { c, w: a >= 1 ? L : L * a, h: a >= 1 ? L / a : L }; }); if (!list.length) return null;
  const lay = packSingles(list); if (!lay) return null;
  const renderPage=async(page,pageIndex)=>{const PX=1240,k=PX/page.W,cv=document.createElement('canvas');cv.width=PX;cv.height=Math.round(page.H*k);
  const g=cv.getContext('2d'),W=cv.width,H=cv.height,hd=page.W*.15*k,m=W*.04;
  g.fillStyle = '#efefef'; g.fillRect(0, 0, W, H); g.fillStyle = '#0a0a0a'; g.fillRect(0, 0, W, hd);
  g.strokeStyle = '#fff'; g.lineWidth = W * .004; g.beginPath(); g.roundRect(m, hd * .17, W - 2 * m, hd * .66, hd * .14); g.stroke();
  g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.font = `800 ${hd * .26}px Geist, Arial, sans-serif`; g.fillText('SKIN', m * 1.6, hd * .44); const sw = g.measureText('SKIN ').width;
  g.fillStyle = '#FFD21F'; g.fillText('LAB', m * 1.6 + sw, hd * .44); g.fillStyle = '#bbb'; g.font = `italic 400 ${hd * .1}px Georgia, serif`; g.fillText('by Baiden Creatives', m * 1.6, hd * .64);
  const tx = W * .36; g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(tx - W * .025, hd * .27, 2, hd * .46);
  g.fillStyle = '#fff'; g.font = `800 ${hd * .17}px Geist, Arial, sans-serif`; let t = (name ? `${name.split(' ')[0]}'s picks` : 'My picks').toUpperCase(); while (g.measureText(t).width > W - tx - m * 1.6 && t.length > 4) t = t.slice(0, -2) + '…'; g.fillText(t, tx, hd * .38);
  g.font = `500 ${hd * .085}px Geist, Arial, sans-serif`; g.fillStyle = '#cfcfcf'; g.fillText('single stickers, picked by you', tx, hd * .55);
  let cx = tx; g.font = `700 ${hd * .07}px Geist, Arial, sans-serif`;
  for (const c of [`${page.items.length} STICKERS`, `${page.size} SHEET`, `SHEET ${pageIndex+1}/${lay.pages.length}`]) { const w = g.measureText(c).width + hd * .14; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.roundRect(cx, hd * .63, w, hd * .13, hd * .065); g.stroke(); g.fillStyle = '#fff'; g.fillText(c, cx + hd * .07, hd * .698); cx += w + hd * .05; }
  g.imageSmoothingQuality = 'high';
  for (const o of page.items) { const r = ims[o.c]; if (r) { g.save();g.translate((o.x+o.bw/2)*k,(o.y+o.bh/2)*k);g.rotate(o.angle*Math.PI/180);g.drawImage(r.im,r.sx,r.sy,r.sw,r.sh,-o.w*k/2,-o.h*k/2,o.w*k,o.h*k);g.restore();}
    if (isFree(o.c)) { const tw = W * .07, th = W * .028, bx = o.x * k + o.w * k - tw * .9, by = o.y * k - th * .2; g.fillStyle = '#5ef2e6'; g.beginPath(); g.roundRect(bx, by, tw, th, th / 2); g.fill();
      g.fillStyle = '#0a0a0a'; g.font = `800 ${th * .62}px Geist, Arial, sans-serif`; g.textAlign = 'center'; g.fillText('FREE', bx + tw / 2, by + th * .54); g.textAlign = 'left'; } }
  await qrOnCanvas(g,W-m-W*.075,hd*.24,W*.075);
  g.fillStyle = '#111'; g.font = `700 ${W * .014}px Geist, Arial, sans-serif`; g.fillText('SKIN LAB', m, H - W * .022); g.textAlign = 'right'; g.fillStyle = '#555'; g.font = `500 ${W * .008}px Geist, Arial, sans-serif`;
  g.fillText(`${page.size} · REAL SIZE · SCAN TO CONTACT`, W - m - W * .085, H - W * .022); g.textAlign = 'left';
  const sx=W*.27,sy=H-W*.018,icon=W*.02;g.strokeStyle='#111';g.lineWidth=Math.max(1,W*.0017);g.beginPath();g.roundRect(sx,sy-icon,icon,icon,W*.003);g.stroke();g.beginPath();g.arc(sx+icon*.5,sy-icon*.5,icon*.22,0,Math.PI*2);g.stroke();g.beginPath();g.arc(sx+icon*.78,sy-icon*.78,icon*.05,0,Math.PI*2);g.fill();const tikx=sx+W*.03;g.beginPath();g.moveTo(tikx+W*.01,sy-W*.018);g.lineTo(tikx+W*.01,sy-W*.005);g.quadraticCurveTo(tikx+W*.01,sy+W*.002,tikx+W*.002,sy);g.quadraticCurveTo(tikx-W*.003,sy-W*.003,tikx,sy-W*.010);g.quadraticCurveTo(tikx+W*.002,sy-W*.016,tikx+W*.01,sy-W*.012);g.fill();g.fillStyle='#111';g.font=`700 ${W*.012}px Geist,Arial,sans-serif`;g.fillText('@skin_labs26',tikx+W*.02,sy-W*.004);
  let img; try { img = cv.toDataURL('image/jpeg', .9); } catch (e) { img = null; }
  return img&&{img,size:page.size,page:pageIndex+1,n:page.items.length};};
  const rendered=[];for(let i=0;i<lay.pages.length;i++)rendered.push(await renderPage(lay.pages[i],i));
  const layout=lay.pages.flatMap((page,sheet)=>page.items.map(o=>({c:o.c,x:+o.x.toFixed(1),y:+o.y.toFixed(1),w:+o.w.toFixed(1),h:+o.h.toFixed(1),angle:o.angle,sheet,W:page.W,H:page.H})));
  const res = rendered[0]?.img && {img:rendered[0].img,images:rendered.map(x=>x.img),sheetSizes:rendered.map(x=>x.size),sheets:rendered.map(({img,...x})=>x),size:rendered.length===1?rendered[0].size:'Mixed',n:codes.length,scaled:false,layout};
  picksCache = { key, res }; return res;
}
function cartAlso() {   // one small row, from the categories already in the cart, never what is already there
  try { const ids = Object.keys(packs).map(k => pkOf(k)).filter(o => o && o.p && o.p.cat && PK[o.id]).map(o => o.id); if (!ids.length) return '';
  const list = related(PK[ids[0]], 8).filter(it => !ids.includes(it.k)).slice(0, 4); if (!list.length) return '';
  return `<div class="grp">You might also like</div><div class="dl cmini">${list.map(it => `<a class="dc" href="${it.href}" onclick="document.getElementById('cart').hidden=true"><span class="di" style="--tb:${it.bg || '#151517'}"><img src="${it.img}" alt="" loading="lazy"></span><b>${esc(it.name)}</b><small>${it.from ? 'from ' : ''}${CUR}${it.price}</small></a>`).join('')}</div>`; } catch (e) { return ''; } }
function localArtThumb(id){return new Promise(resolve=>{try{const req=indexedDB.open('sl-art',1);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('art'))req.result.createObjectStore('art',{keyPath:'id'});};req.onsuccess=()=>{const db=req.result;try{const t=db.transaction('art','readonly'),r=t.objectStore('art').get(id);r.onsuccess=()=>resolve(r.result&&r.result.thumb||'');r.onerror=()=>resolve('');}catch(e){resolve('');}};req.onerror=()=>resolve('');}catch(e){resolve('');}});}
function openCart(focus) { try { prunePacks();
  const items = Object.entries(cart), pk = Object.entries(packs), b = $('#c-body'), designs = cleanDesigns();
  const designSkinCount = designs.reduce((n,x) => n + dsgSkins(x.d) + (dsgPad(x.d)?1:0),0);
  if (!items.length && !pk.length && !designs.length) {
    b.innerHTML = `${cartAlso()}<div class="sum" aria-label="Payment summary"><span class="lbl">Payment summary</span>
      <div class="sline"><span>Products</span><span>${CUR}${money()}</span></div>
      <div class="sline"><span>Optional free sticker</span><span>${(() => { const codes=allDesigns().flatMap(d=>Object.values(d.items||{}).flat().map(o=>o.c)),c=codes.find(isFree)||freeCode(),f=FREE.find(x=>x.code===c);return f?esc(f.name)+' · FREE':'skipped'; })()}</span></div>
      <div class="sline"><span>Delivery</span><span>to be confirmed on WhatsApp</span></div>
      <div class="big" style="border:0;padding:0;margin:6px 0 0"><span>${PAY ? 'Pay now' : 'Total'}</span><span>${priceTxt(money(), designSkinCount > 0)}</span></div><div class="small"><span>${PAY ? 'Secure payment with Mobile Money (Moolre). Delivery is not included and is agreed with you before we send.' : 'Pay with MoMo when we confirm · delivery agreed with you'}</span></div></div>
    <form class="ck" id="ck" novalidate>
      <div class="grp">Your details</div>
      <ol class="steps3" aria-label="Checkout steps"><li class="on">Review</li><li class="on">Your details</li><li>Pay on Moolre</li><li>Order confirmed</li></ol>
      <div class="fld" id="f-name"><label for="c-name">Name</label><input id="c-name" autocomplete="name" placeholder="e.g. Ama Mensah" value="${esc(who.name)}" required aria-describedby="e-name"><small class="fe" id="e-name"></small></div>
      <div class="fld" id="f-phone"><label for="c-phone">WhatsApp number</label><input id="c-phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="e.g. 024 123 4567" value="${esc(who.phone || '')}" required aria-describedby="e-phone"><small class="fe" id="e-phone"></small></div>
      ${PAY ? `<div class="fld"><label for="c-email">Email <span style="opacity:.6">(optional, for your receipt)</span></label><input id="c-email" type="email" inputmode="email" autocomplete="email" placeholder="e.g. ama@gmail.com" value="${esc(who.email || '')}"></div>` : ''}
      <div class="fld"><label for="c-loc">Location</label><input id="c-loc" autocomplete="address-level2" placeholder="e.g. East Legon" value="${esc(who.loc)}"></div>
      <button class="btn y" type="submit" id="c-send"${singlesShort() ? ' disabled aria-disabled="true"' : ''}>${singlesShort() ? `Add ${CUR}${singlesShort()} more to check out` : PAY && money() ? `Pay ${CUR}${money()} securely` : `Place order${money() ? ` · ${CUR}${money()}` : ''}`}</button>
      <p class="small ckn">${PAY ? 'Secure Mobile Money payment (MTN, Telecel, AT) by Moolre. Your order is placed the moment your payment is confirmed.' : 'Online payment is switched off right now. Chat with us on WhatsApp and we will help you order.'}</p>
    </form>${FREE.length ? `<div class="grp">Optional · free sticker (skip if you don't want one)</div>${dsgFree() ? `<p class="small" style="margin:4px 0 10px">Your free sticker is already on your laptop design.</p>` : `<div class="fl fl2">${FREE.map(x => `<button type="button" class="fc ${x.code === freePick ? 'on' : ''}" data-free="${x.code}" aria-label="Choose ${esc(x.name)}, free"><img src="free/${x.code}-s.webp" alt="" loading="lazy"><i>FREE</i></button>`).join('')}<button type="button" class="fc ${freePick ? '' : 'on'}" data-free="skip" aria-label="Skip free sticker"><span aria-hidden="true" style="font-size:22px">×</span><i>SKIP</i></button></div>`}` : ''}<div class="empty-c"><b>Your cart is empty</b>Pick a pack, or design your laptop.</div><a class="btn y" href="#" id="c-go">Choose a category</a>`;
    $('#c-go').onclick = () => $('#cart').hidden = true; $('#cart').hidden = false; return;
  }
  try { b.innerHTML = `
    ${designs.length ? `<div class="grp">Your laptop designs</div><p class="cart-save-note">Saved on this device. It becomes a Skin Lab order when you complete checkout and payment.</p><div class="dsg-cart">${designs.map(({id,d,q=1},i) => { const dn=Object.values(d.items||{}).flat().length, price=dsgPrice(d), editData={li:d.li,col:d.col,name:d.name||d.laptop,packName:d.packName,scr:d.scr,skin:d.skin||{},skinSize:d.skinSize,texture:d.texture||{},artT:d.artT||{},items:d.items||{}},surfaces=[['lid','Laptop lid'],['kb','Keyboard'],['pad','Trackpad'],['bot','Laptop bottom']].filter(([key])=>d.skin&&d.skin[key]).map(([key,label])=>{const sid=d.skin[key],raw=String(sid),uploaded=raw.startsWith('up:'),artId=uploaded?raw.slice(3):'',solid=solidInfo(raw),src=uploaded||solid?'':`/skins/${encodeURIComponent(raw)}-s.${IX}`,alt=uploaded?'Your uploaded artwork':solid?solid.name+' ('+solid.hex.toUpperCase()+')':skinName(sid);return `<div class="dsg-surface"><span class="dsg-surface-img" ${uploaded?`data-art-thumb="${esc(artId)}"`:solid?`style="background:${solid.hex}"`:''}>${src?`<img src="${src}" alt="">`:uploaded?'✦':solid?'':'✦'}</span><span><b>${label}</b><small>${esc(alt)}</small></span></div>`;}).join(''); return `<div class="mypk" data-design="${esc(id)}">${((d.sheets&&d.sheets.length?d.sheets:[d.sheet]).filter(Boolean).length?(d.sheets&&d.sheets.length?d.sheets:[d.sheet]).filter(Boolean):[null]).map((src,page)=>`${src ? `<button type="button" class="mys" data-sheet="${esc(id)}" data-page="${page}" aria-label="See ${esc(d.sheetSizes?.[page]||d.sheetSize||'sheet')} sheet ${page+1} bigger"><img src="${esc(src)}" alt="${esc(d.sheetSizes?.[page]||'')} sticker sheet ${page+1}"><small>${esc(d.sheetSizes?.[page]||d.sheetSize||'')} · sheet ${page+1}</small></button>` : `<span class="mys" aria-hidden="true"><span style="font-size:20px">🎨</span><small>${esc(d.sheetSizes?.[page]||d.sheetSize||'')} · sheet ${page+1}</small></span>`}`).join('')}<div class="myt">${d.thumb ? `<img src="${esc(d.thumb)}" alt="Your laptop design">` : ''}<span class="lbl">Design ${i+1}</span><b>${esc(d.packName || d.laptop || 'Laptop design')}</b><span>${esc(d.laptop || d.name || '')} · ${dn} sticker${dn===1?'':'s'}${dsgSkins(d) ? ' · skin' : ''}${dsgPad(d) ? ' · trackpad skin' : ''}</span>${surfaces?`<div class="dsg-surfaces" aria-label="Selected skins by laptop surface">${surfaces}</div>`:''}<span class="pr">${CUR}${price*q}${q>1?` · ${q} copies`:''}</span><span class="dl"><a href="/design/?edit=${encodeURIComponent(id)}#d-${b64u.enc(new TextEncoder().encode(JSON.stringify(editData)))}" data-edit="${esc(id)}">Edit</a><button type="button" class="lnk" data-remove-design="${esc(id)}">Remove</button><span class="dqty"><button type="button" data-dq="${esc(id)}" data-d="-1" aria-label="Remove one copy">−</button><b>${q}</b><button type="button" data-dq="${esc(id)}" data-d="1" aria-label="Add one copy">+</button></span></span></div></div>`; }).join('')}</div>` : ''}
    ${pk.length ? `<div class="rows">${pk.map(([k, q]) => `<div class="row"><div class="th">${(() => { const p = pkOf(k), src = p && p.img ? sh(p.img, 'sheets-sm') : ''; return src && !String(src).includes('undefined') ? `<img src="${esc(src)}" alt="" loading="lazy" style="height:54px;width:auto;border-radius:3px">` : `<span aria-hidden="true" style="font-size:22px;line-height:54px">🛍️</span>`; })()}</div><div class="nm"><b style="font-family:var(--body)">${esc(pkOf(k).p.nice)}</b><span>${(pkOf(k).skin || pkOf(k).decal) ? `${SZ[pkOf(k).size]} · ${pkOf(k).fit}` : `${SZ[pkOf(k).size]} · ${pkOf(k).n} stickers`} · ${CUR}${pkOf(k).price}</span></div>
      <div class="qty"><button type="button" data-p="${k}" data-d="-1" aria-label="One less ${esc(pkOf(k).label)}">−</button><span>${q}</span><button type="button" data-p="${k}" data-d="1" aria-label="One more ${esc(pkOf(k).label)}">+</button></div></div>`).join('')}</div>` : ''}
    ${items.length || freeCode() ? `<div class="mypk" id="c-picks"><div class="pick-sheets" id="c-psheets"><span class="lbl">Laying out your sheets…</span></div>
      <div class="myt"><span class="lbl">Your singles sheet</span><b>${esc(who.name ? who.name.split(' ')[0] + "'s picks" : 'My picks')}</b><span id="c-pinfo">${nSingles()} sticker${nSingles() === 1 ? '' : 's'} · ${PICK_CM} cm each</span><span class="pr">${CUR}${nSingles() * PRICE}</span></div></div>
      <div class="row" id="c-picksrow" style="cursor:pointer"><div class="th"><b style="font-size:20px">${items.reduce((n, [, q]) => n + q, 0)}</b></div><div class="nm"><b>Your picks</b><span>${items.reduce((n, [, q]) => n + q, 0)} stickers · ${CUR}${items.reduce((n, [, q]) => n + q, 0) * PRICE}</span></div><span class="lnk" id="c-pickstoggle" style="white-space:nowrap">View items</span></div><div class="rows" id="c-picksitems" hidden>${items.filter(([c]) => CODE[c]).map(([c, q]) => `<div class="row"><div class="th">${spr(CODE[c].p, CODE[c].it, 50)}</div><div class="nm"><b>${c}</b><span>${esc(CODE[c].p.nice)}</span></div>
      <div class="qty"><button type="button" data-q="${c}" data-d="-1" aria-label="One less ${c}">−</button><span>${q}</span><button type="button" data-q="${c}" data-d="1" aria-label="One more ${c}">+</button></div></div>`).join('')}</div>` : ''}
    <div class="sum" aria-label="Payment summary"><span class="lbl">Payment summary</span>
      <div class="sline"><span>Products</span><span>${CUR}${money()}</span></div>
      <div class="sline"><span>Optional free sticker</span><span>${(() => { const codes=allDesigns().flatMap(d=>Object.values(d.items||{}).flat().map(o=>o.c)),c=codes.find(isFree)||freeCode(),f=FREE.find(x=>x.code===c);return f?esc(f.name)+' · FREE':'skipped'; })()}</span></div>
      <div class="sline"><span>Delivery</span><span>to be confirmed on WhatsApp</span></div>
      <div class="big" style="border:0;padding:0;margin:6px 0 0"><span>${PAY ? 'Pay now' : 'Total'}</span><span>${priceTxt(money(), designSkinCount > 0)}</span></div><div class="small"><span>${PAY ? 'Secure payment with Mobile Money (Moolre). Delivery is not included and is agreed with you before we send.' : 'Pay with MoMo when we confirm · delivery agreed with you'}</span></div></div>
    <form class="ck" id="ck" novalidate>
      <div class="grp">Your details</div>
      <ol class="steps3" aria-label="Checkout steps"><li class="on">Review</li><li class="on">Your details</li><li>Pay on Moolre</li><li>Order confirmed</li></ol>
      <div class="fld" id="f-name"><label for="c-name">Name</label><input id="c-name" autocomplete="name" placeholder="e.g. Ama Mensah" value="${esc(who.name)}" required aria-describedby="e-name"><small class="fe" id="e-name"></small></div>
      <div class="fld" id="f-phone"><label for="c-phone">WhatsApp number</label><input id="c-phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="e.g. 024 123 4567" value="${esc(who.phone || '')}" required aria-describedby="e-phone"><small class="fe" id="e-phone"></small></div>
      ${PAY ? `<div class="fld"><label for="c-email">Email <span style="opacity:.6">(optional, for your receipt)</span></label><input id="c-email" type="email" inputmode="email" autocomplete="email" placeholder="e.g. ama@gmail.com" value="${esc(who.email || '')}"></div>` : ''}
      <div class="fld"><label for="c-loc">Location</label><input id="c-loc" autocomplete="address-level2" placeholder="e.g. East Legon" value="${esc(who.loc)}"></div>
      <button class="btn y" type="submit" id="c-send"${singlesShort() ? ' disabled aria-disabled="true"' : ''}>${singlesShort() ? `Add ${CUR}${singlesShort()} more to check out` : PAY && money() ? `Pay ${CUR}${money()} securely` : `Place order${money() ? ` · ${CUR}${money()}` : ''}`}</button>
      <p class="small ckn">${PAY ? 'Secure Mobile Money payment (MTN, Telecel, AT) by Moolre. Your order is placed the moment your payment is confirmed.' : 'Online payment is switched off right now. Chat with us on WhatsApp and we will help you order.'}</p>
    </form>${FREE.length ? `<div class="grp">Optional · free sticker (skip if you don't want one)</div>${dsgFree() ? `<p class="small" style="margin:4px 0 10px">Your free sticker is already on your laptop design.</p>` : `<div class="fl fl2">${FREE.map(x => `<button type="button" class="fc ${x.code === freePick ? 'on' : ''}" data-free="${x.code}" aria-label="Choose ${esc(x.name)}, free"><img src="free/${x.code}-s.webp" alt="" loading="lazy"><i>FREE</i></button>`).join('')}<button type="button" class="fc ${freePick ? '' : 'on'}" data-free="skip" aria-label="Skip free sticker"><span aria-hidden="true" style="font-size:22px">×</span><i>SKIP</i></button></div>`}` : ''}
    ${cartAlso()}
    ${singlesShort() ? `<div class="minbar" role="status"><b>Add ${CUR}${singlesShort()} more to check out</b><span>Single stickers start from ${CUR}${MIN_SINGLES} an order (that's ${Math.ceil(MIN_SINGLES / PRICE)} stickers), because your picks print on a sheet of their own. Add ${Math.ceil(singlesShort() / PRICE)} more sticker${Math.ceil(singlesShort() / PRICE) > 1 ? 's' : ''}, or a full pack.</span><i style="--p:${Math.round(singlesSub() / MIN_SINGLES * 100)}%"></i></div>` : ''}
    <button class="btn o" type="button" id="c-clear">Empty cart</button>`; } catch (e) { console.error('openCart render', e); b.innerHTML = `<div class="grp">Your cart</div><div class="sum"><span class="lbl">Payment summary</span><div class="sline"><span>Products</span><span>${CUR}${money()}</span></div></div><form class="ck" id="ck" novalidate><div class="grp">Your details</div><div class="fld"><label for="c-name">Name</label><input id="c-name" value="${esc(who.name)}"></div><div class="fld"><label for="c-phone">WhatsApp number</label><input id="c-phone" type="tel" value="${esc(who.phone || '')}"></div><div class="fld"><label for="c-loc">Location</label><input id="c-loc" value="${esc(who.loc)}"></div><button class="btn y" type="submit" id="c-send">${PAY && money() ? `Pay ${CUR}${money()} securely` : 'Place order'}</button></form><button class="btn o" type="button" id="c-clear">Empty cart</button>`; }
  try { b.querySelectorAll('[data-art-thumb]').forEach(async box=>{const thumb=await localArtThumb(box.dataset.artThumb);if(thumb&&box.isConnected){box.textContent='';const im=document.createElement('img');im.src=thumb;im.alt='Your uploaded artwork';box.appendChild(im);}}); } catch (e) {}
  const keep = () => { try { who = { ...who, name: $('#c-name').value.trim(), phone: $('#c-phone').value.trim(), loc: $('#c-loc').value.trim(), email: $('#c-email') ? $('#c-email').value.trim() : who.email || '' }; store.set('sl-who', who); } catch (e) {} };
  try { ['#c-name', '#c-phone', '#c-loc', '#c-email'].filter(s => $(s)).forEach(s => $(s).addEventListener('input', () => { keep(); $(s).closest('.fld').classList.remove('err'); })); } catch (e) {}
  b.onclick = e => { const fr = e.target.closest('[data-free]'); if (fr) { pickFree(fr.dataset.free, true); picksCache.key = ''; return openCart(); }
    const sh = e.target.closest('[data-sheet]'); if (sh) { const item=designs.find(x=>x.id===sh.dataset.sheet); if(item){const page=Math.max(0,+sh.dataset.page||0),src=(item.d.sheets||[])[page]||item.d.sheet;if(src){$('#lb-img').src=src;$('#lb').hidden=false;}} return; }
    const rm = e.target.closest('[data-remove-design]'); if (rm) { const next=designs.filter(x=>x.id!==rm.dataset.removeDesign); store.set('sl-designs',next); store.set('sl-dsg',next[0]?.d||null); updBar(); openCart(); return; }
    const dq=e.target.closest('[data-dq]');if(dq){const next=designs.map(x=>x.id===dq.dataset.dq?{...x,q:Math.max(1,Math.min(99,(+x.q||1)+(+dq.dataset.d)))}:x);store.set('sl-designs',next);store.set('sl-dsg',next[0]?.d||null);updBar();openCart();return;}
    const k = e.target.closest('[data-q],[data-p]'); if (!k) return;
  const pr = $('#c-picksrow'), pi = $('#c-picksitems'), pt = $('#c-pickstoggle');
  if (pr && pi && pt) pr.onclick = e => { if (e.target.closest('[data-q]')) return; pi.hidden = !pi.hidden; pt.textContent = pi.hidden ? 'View items' : 'Hide items'; };
    if (k.dataset.q) setQty(k.dataset.q, (cart[k.dataset.q] || 0) + +k.dataset.d); else setPack(k.dataset.p, (packs[k.dataset.p] || 0) + +k.dataset.d); openCart(); };
  $('#ck').onsubmit = e => { e.preventDefault(); keep(); placeOrder(); };
  $('#c-clear').onclick = () => { cart = {}; packs = {}; store.set('sl-designs', []); store.set('sl-dsg', null); saveCart(); updBar(); openCart(); };
  try { if (items.length || freeCode()) singlesSheet(who.name).then(r => { const box=$('#c-psheets');if(!box)return;if(!r){box.innerHTML='<span class="lbl">We will lay out your sheet after you order.</span>';return;}box.innerHTML=(r.images||[r.img]).map((src,i)=>`<button type="button" class="mys" data-picks-page="${i}" aria-label="Preview ${r.sheetSizes?.[i]||r.size} singles sheet ${i+1}"><img src="${src}" alt="${r.sheetSizes?.[i]||r.size} singles sheet ${i+1}"><small>${r.sheetSizes?.[i]||r.size} · sheet ${i+1}</small></button>`).join('');$('#c-pinfo').textContent=`${r.size} · ${r.images?.length||1} sheet${(r.images?.length||1)===1?'':'s'} · ${r.n} stickers, real size`;box.onclick=e=>{const b=e.target.closest('[data-picks-page]');if(!b)return;$('#lb-img').src=(r.images||[r.img])[+b.dataset.picksPage];$('#lb').hidden=false;};}).catch(() => { const box=$('#c-psheets'); if(box) box.innerHTML='<span class="lbl">We will lay out your sheet after you order.</span>'; }); } catch (e) {}
  $('#cart').hidden = false;
  if (focus) setTimeout(() => { const f = !who.name ? '#c-name' : !who.phone ? '#c-phone' : null; if (f) $(f).focus(); else $('#ck').scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 250);
  } catch (e) { console.error('openCart', e); try { prunePacks(); } catch (_) {} $('#cart').hidden = false; } }
const phoneOk = p => { let d = String(p || '').replace(/\D/g, ''); if (d.startsWith('00')) d = d.slice(2); if (d.startsWith('0')) d = '233' + d.slice(1); else if (d.length === 9) d = '233' + d; return /^233[235]\d{8}$/.test(d) || (!d.startsWith('233') && /^[1-9]\d{9,13}$/.test(d)); };
const phoneIntl = p => { let d = p.replace(/\D/g, ''); if (d.startsWith('0')) d = '233' + d.slice(1); else if (d.length === 9) d = '233' + d; return d; };
// the customer's own pictures (kept on this phone by the Design Studio) go up just before checkout, one per surface
const artGet = id => new Promise(ok => { try { const r = indexedDB.open('sl-art', 1); r.onupgradeneeded = () => r.result.createObjectStore('art', { keyPath: 'id' });
  r.onsuccess = () => { try { const q = r.result.transaction('art').objectStore('art').get(id); q.onsuccess = () => ok(q.result || null); q.onerror = () => ok(null); } catch (e) { ok(null); } }; r.onerror = () => ok(null); } catch (e) { ok(null); } });
async function uploadArt(dg) {
  const out = [], done = {};
  for (const k of ['lid', 'kb', 'pad', 'bot']) { const v = String((dg.skin || {})[k] || ''); if (!v.startsWith('up:')) continue; const id = v.slice(3);
    if (!done[id]) { const a = await artGet(id); if (!a) throw new Error('Your picture is not on this phone any more. Open the Design Studio and add it again');
      const bm = await createImageBitmap(a.blob), c = document.createElement('canvas'); let q = .92, sc = 1, img;
      for (let i = 0; i < 4; i++) { c.width = Math.round(bm.width * sc); c.height = Math.round(bm.height * sc); const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); g.drawImage(bm, 0, 0, c.width, c.height);
        img = c.toDataURL(a.alpha ? 'image/png' : 'image/jpeg', q); if (img.length < 4.1e6) break; sc *= .8; q = .88; }
      const r = await fetch('/api/art/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ img }) }), j = await r.json().catch(() => ({}));
      if (!r.ok || !j.path) throw new Error(j.error || 'Your picture did not upload. Try again'); done[id] = { path: j.path, w: c.width, h: c.height, name: a.name }; }
    out.push({ surface: k, ...done[id], t: (dg.artT || {})[k] || null }); }
  return out;
}
const SOLIDX = {'s-black':['Matte black','#121213'],'s-white':['Gloss white','#f2f2f0'],'s-sand':['Sand','#d8cbb6'],'s-red':['Deep red','#6e1a1f'],'s-navy':['Navy','#1d2a44'],'s-forest':['Forest green','#1e4d2b'],'s-royal':['Royal blue','#1f3f9e'],'s-burgundy':['Burgundy','#5e1f2e'],'s-hotpink':['Hot pink','#d63384'],'s-gold':['Metallic gold','#c9a227']};
const solidInfo = id => { const s = String(id || ''); if (s === 's-custom') { let c = ''; try { c = localStorage.getItem('sl-custom-colour') || ''; } catch (e) {} return { name: 'Custom colour', hex: c || '#121213' }; } const x = SOLIDX[s]; return x ? { name: x[0], hex: x[1] } : null; };
const skinLabel = id => { const so = solidInfo(id); return so ? so.name + ' (' + so.hex.toUpperCase() + ')' : skinName(id); };
const skinName = id => String(id).startsWith('up:') ? 'Your own artwork' : (SKIN[id] || [])[1] || id;
async function placeOrder() {
  const designEntries=cleanDesigns(),designs=designEntries.map(x=>x.d),pk = Object.entries(packs), items = Object.entries(cart);
  if (!pk.length && !items.length && !designs.length) return toast('Add a sheet, a sticker or a skin.');
  if (singlesShort()) return toast(`Single stickers start from ${CUR}${MIN_SINGLES}. Add ${CUR}${singlesShort()} more`);
  const ferr = (f, m) => { const el = $('#e-' + f); if (el) el.textContent = m || ''; $('#f-' + f).classList.toggle('err', !!m); };
  ferr('name'); ferr('phone');
  if (!who.name || who.name.length < 2) { ferr('name', 'Add your name so we know whose order it is'); $('#c-name').focus(); return; }
  if (!phoneOk(who.phone || '')) { ferr('phone', 'Use a WhatsApp number like 024 123 4567 or +233 24 123 4567'); $('#c-phone').focus(); return; }
  const btn = $('#c-send'); btn.disabled = true; btn.textContent = 'Preparing your order…';
  const prepared = []; for (const entry of designEntries) { let art=[]; try { if (Object.values(entry.d.skin||{}).some(v=>String(v).startsWith('up:'))) { btn.textContent='Uploading your picture…'; art=await uploadArt(entry.d); } } catch(e) { btn.disabled=false;btn.textContent='Try again';return toast(e.message); } prepared.push({entry,art}); }
  const body = { name: who.name, phone: phoneIntl(who.phone), email: who.email || '', loc: who.loc, total: money(), laptop: (designs[0]?.laptop || designs[0]?.name || (myLap() || {}).n || ''),
    packs: pk.map(([k, q]) => { const o = pkOf(k); return { key: k, label: o.skin ? `${o.label} (${o.fit})` : `${o.p.nice} · ${SZ[o.size]}`, size: o.size, sheetSizes:o.p?.sheetSizes||[], n: o.n, q, price: o.price }; }),
    singles: items.map(([c, q]) => ({ code: c, q, pack: CODE[c].p.nice, img: new URL(stickerSrc(c), location.href).href })),
    ...(dsgFree() || freeCode() ? { free: (() => { const c=allDesigns().flatMap(d=>Object.values(d.items||{}).flat().map(o=>o.c)).find(isFree)||freeCode(),x=FREE.find(f=>f.code===c);return x?{code:c,name:x.name,img:new URL(`free/${c}.webp`,location.href).href,onDesign:!!dsgFree()}:null; })() } : {}),
    picks: items.length ? await singlesSheet(who.name).then(r => r && { sheet:r.img,sheets:r.images||[r.img],sheetSizes:r.sheetSizes||[r.size],size:r.size,n:r.n,scaled:false,layout:r.layout }).catch(() => null) : null,
    designs: await Promise.all(prepared.map(async ({entry,art}) => { const dg=entry.d; return { cartId:entry.id,q:Math.max(1,+entry.q||1),line:dsgLine(dg),laptop:dg.laptop||dg.name,packName:dg.packName,li:dg.li,scr:dg.scr,col:dg.col,size:dg.sheetSize||'',n:Object.values(dg.items).flat().length,skins:Object.entries(dg.skin||{}).filter(([,v])=>v).map(([k,id])=>(k==='pad'?'Trackpad: ':'')+skinLabel(id)),skinSize:dsgSkins(dg)?(dg.skinSize||'M'):'',skinPrice:dsgSkins(dg)?SKINP[dg.skinSize||'M'].price:0,layout:(dg.layout||[]).map(l=>({...l,editorW:l.w,editorH:l.h})),sheetSizes:dg.sheetSizes||[],sheets:dg.sheets||[],scaled:false,sheet:dg.sheet||null,mock:dg.thumb||null,texture:dg.texture||{},raw:dsgPack(dg),art}; })),
    design: null };
  try {
    const r = await fetch('/api/order/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }), j = await r.json().catch(() => ({}));
    if (!r.ok || !j.id) { if (j.field) ferr(j.field === 'phone' ? 'phone' : 'name', j.error); throw new Error(j.error || 'The order could not be sent'); }
    // nothing is ordered yet: the cart stays until Moolre confirms the payment (the order page then clears it)
    store.set('sl-pending', { id: j.id, at: Date.now(), total: j.total, last: { packs: { ...packs }, cart: { ...cart }, designs:designEntries, at: Date.now() } });
    btn.textContent = 'Opening Moolre…'; location.href = j.url;
  } catch (e) {
    btn.disabled = false; btn.textContent = 'Try again';
    const f = $('#ckfail') || Object.assign(document.createElement('div'), { id: 'ckfail', className: 'ckfail' }); btn.after(f);
    f.innerHTML = `<b>${esc(e.message || 'No connection')}.</b> Check your internet and try again, or <a href="https://wa.me/${WA}?text=${encodeURIComponent(`Hello Skin Lab, I'd like to order (my order would not send). Name: ${who.name}`)}" target="_blank" rel="noopener">chat with us on WhatsApp</a>.`;
  }
}
const payLink = id => fetch('/api/pay/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) }).then(r => r.json()).then(j => j.url || null).catch(() => null);
function orderDone(id, body) {
  cartAt = 0;
  const pay = PAY && body.total > 0;
  $('#c-body').innerHTML = `<div class="okd"><span class="okc">✓</span><span class="lbl">Order ${esc(id)}</span><h3>Order received, <em>${esc(body.name.split(' ')[0])}.</em></h3>
    <p>${pay ? `Pay ${CUR}${body.total} to send it to print. We'll WhatsApp you at <b>+${esc(body.phone)}</b> about delivery.` : `We'll message you on WhatsApp at <b>+${esc(body.phone)}</b> to confirm your order and payment.`}</p>
    ${pay ? `<a class="btn y" href="/o/${esc(id)}/">Pay ${CUR}${body.total} now</a>` : ''}<a class="btn ${pay ? 'o' : 'y'}" href="/o/${esc(id)}/">See my order</a><button class="btn o" type="button" id="okb">Back to the shop</button></div>`;
  $('#okb').onclick = () => { cartAt = 0; $('#cart').hidden = true; location.hash = ''; }; buzz();
}
function reorder() { const l = store.get('sl-last', null); if (!l) return; cart = {}; packs = {};
  Object.entries(l.cart || {}).forEach(([c, q]) => { if (CODE[c]) cart[c] = q; }); Object.entries(l.packs || {}).forEach(([k, q]) => { if (pkOf(k)) packs[k] = q; });
  saveCart(); updBar(); openCart(); }
// one tap: everything picked goes to WhatsApp as one message; the cart is still there to change amounts
// Buy now: just this one product (+ the free sticker) -> Moolre -> back to the order page. The cart is left as it is.
function buyNow(k) {
  if (!PAY) return orderNow([[k, 1]], []);
  const o = pkOf(k); if (!o) return;
  let box = $('#qb'); if (!box) { box = document.createElement('div'); box.id = 'qb'; box.className = 'sheet'; document.body.appendChild(box); box.addEventListener('click', e => { if (e.target === box) box.hidden = true; }); }
  const thumb = sh(o.img, 'sheets-sm');
  box.innerHTML = `<div class="in" role="dialog" aria-label="Buy now"><div class="grab"></div><h3>Buy now <button type="button" class="chip" id="qb-x">Close</button></h3>
    <div class="row" style="border:0;padding:0 0 6px"><div class="th"><img src="${thumb}" alt="" style="height:64px;width:auto;border-radius:3px" onerror="this.style.display='none'"></div><div class="nm"><b style="font-family:var(--body)">${esc((o.skin || o.decal) ? o.label : `${o.p.nice} · ${SZ[o.size]}`)}</b><span>${(o.skin || o.decal) ? o.fit : `${o.n} stickers`}</span></div><b style="font-size:20px">${CUR}${o.price}</b></div>
    ${FREE.length ? `<div class="grp">Optional · free sticker (skip if you don't want one)</div><div class="fl" id="qb-fr" style="margin-bottom:12px;flex-shrink:0">${FREE.map(x => `<button type="button" class="fc ${x.code === freeCode() ? 'on' : ''}" data-free="${x.code}" aria-label="${x.code === freeCode() ? 'Remove' : 'Choose'} ${esc(x.name)}, free"><img src="free/${x.code}-s.webp" alt="" loading="lazy"><i>FREE</i></button>`).join('')}<button type="button" class="fc ${freeCode() ? '' : 'on'}" data-free="skip" aria-label="Skip free sticker"><span aria-hidden="true" style="font-size:22px">×</span><i>SKIP</i></button></div>` : ''}
    <form class="ck" id="qb-f" novalidate>
      <div class="fld" id="qf-name"><label for="q-name">Name</label><input id="q-name" autocomplete="name" placeholder="e.g. Ama Mensah" value="${esc(who.name || '')}"></div>
      <div class="fld" id="qf-phone"><label for="q-phone">WhatsApp number</label><input id="q-phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="e.g. 024 123 4567" value="${esc(who.phone || '')}"></div>
      <div class="fld"><label for="q-loc">Location</label><input id="q-loc" autocomplete="address-level2" placeholder="e.g. East Legon" value="${esc(who.loc || '')}"></div>
      <div class="sum" aria-label="Payment summary"><span class="lbl">Payment summary</span><div class="sline"><span>${esc(o.skin || o.decal ? o.label : `${o.p.nice} · ${SZ[o.size]}`)}</span><span>${CUR}${o.price}</span></div>
        <div class="sline"><span>Optional free sticker</span><span id="qb-fn">${(() => { const f = FREE.find(x => x.code === freeCode()); return f ? esc(f.name) + ' · FREE' : 'skipped'; })()}</span></div><div class="sline"><span>Delivery</span><span>to be confirmed on WhatsApp</span></div>
        <div class="big" style="border:0;padding:0;margin:6px 0 0"><span>Pay now</span><span>${CUR}${o.price}</span></div></div>
      <button class="btn y" type="submit" id="qb-go">Pay ${CUR}${o.price} securely</button>
      <p class="small ckn">You'll pay on Moolre, then come straight back here to see your order. We WhatsApp you about delivery.</p></form></div>`;
  $('#qb-x').onclick = () => box.hidden = true;
  if ($('#qb-fr')) $('#qb-fr').onclick = e => { const b = e.target.closest('[data-free]'); if (!b) return; pickFree(b.dataset.free, true); box.querySelectorAll('#qb-fr .fc').forEach(x => x.classList.toggle('on', x.dataset.free === freeCode() || x.dataset.free === 'skip' && !freeCode())); const f = FREE.find(x => x.code === freeCode()); if ($('#qb-fn')) $('#qb-fn').textContent = f ? f.name + ' · FREE' : 'skipped'; };
  $('#qb-f').onsubmit = async e => { e.preventDefault();
    who = { ...who, name: $('#q-name').value.trim(), phone: $('#q-phone').value.trim(), loc: $('#q-loc').value.trim() }; store.set('sl-who', who);
    const qerr = (f, m) => { $('#qf-' + f).classList.toggle('err', !!m); let el = $('#qe-' + f); if (!el) { el = Object.assign(document.createElement('small'), { className: 'fe', id: 'qe-' + f }); $('#qf-' + f).appendChild(el); $('#q-' + f).setAttribute('aria-describedby', 'qe-' + f); } el.textContent = m || ''; };
    qerr('name'); qerr('phone');
    if (!who.name || who.name.length < 2) { qerr('name', 'Add your name so we know whose order it is'); $('#q-name').focus(); return; }
    if (!phoneOk(who.phone || '')) { qerr('phone', 'Use a WhatsApp number like 024 123 4567'); $('#q-phone').focus(); return; }
    const btn = $('#qb-go'); btn.disabled = true; btn.textContent = 'Opening Moolre…';
    const fc = freeCode(), fx = FREE.find(f => f.code === fc);
    const body = { name: who.name, phone: phoneIntl(who.phone), email: who.email || '', loc: who.loc, total: o.price, laptop: (myLap() || {}).n || '',
      packs: [{ key: k, label: (o.skin || o.decal) ? `${o.label} (${o.fit})` : `${o.p.nice} · ${SZ[o.size]}`, size: o.size, n: o.n, q: 1, price: o.price }], singles: [],
      free: fx ? { code: fc, name: fx.name, img: new URL(`free/${fc}.webp`, location.href).href, onDesign: false } : null };
    try {
      const r = await fetch('/api/order/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }), j = await r.json().catch(() => ({}));
      if (!r.ok || !j.id) throw new Error(j.error || 'The order could not be sent');
      store.set('sl-pending', { id: j.id, at: Date.now(), total: j.total, last: {} });
      location.href = j.url || `/o/${j.id}/`;
    } catch (x) { btn.disabled = false; btn.textContent = 'Try again'; toast(x.message || 'No connection, try again'); }
  };
  box.hidden = false; buzz();
}
function orderNow(pk = [], items = []) {   // add, then straight to the checkout form
  pk.forEach(([k, q]) => { if (!packs[k]) packs[k] = q; }); items.forEach(([c, q]) => { if (!cart[c]) cart[c] = q; });
  saveCart(); updBar(); buzz(); openCart(true); }
$('#bar-go').onclick = () => openCart(true); $('#bar').querySelector('.t').onclick = openCart; $('#t-cart').onclick = openCart;
// The cart buttons are re-rendered by the app, which wipes direct .onclick bindings. Delegated
document.addEventListener('click', e => { const b = e.target.closest('#nv-cart, .hic-cart, #t-cart, #bar-go, #bar .t'); if (!b) return; e.preventDefault(); openCart(b.id === 'bar-go' || b.id === 't-cart'); }, true);
$('#c-x').onclick = () => { cartAt = 0; $('#cart').hidden = true; };

// send your inspo
function openInspo() {
  $('#i-name').value = who.name || ''; $('#inspo').hidden = false;
}
$('#i-x').onclick = () => $('#inspo').hidden = true;

$('#i-send').onclick = () => {
  const name = $('#i-name').value.trim(), idea = $('#i-idea').value.trim(), qty = $('#i-qty').value.trim();
  if (!idea) { $('#f-idea').classList.add('err'); $('#i-idea').focus(); toast('Tell us a little about what you want'); return; }
  if (name) { who.name = name; store.set('sl-who', who); }
  const t = `Hello Skin Lab, I want custom stickers.\n\nIdea: ${idea}${qty ? `\nHow many: ${qty}` : ''}${name ? `\nName: ${name}` : ''}\n\nI'll send my pictures here.`;
  const u = waLink(t); if (!window.open(u, '_blank', 'noopener')) location.href = u;
};

let pkCode = null;
function peek(code) { pkCode = code; const { p, it } = CODE[code]; $('#pk-st').style.background = p.bg; $('#pk-st').innerHTML = spr(p, it, Math.min(240, innerWidth - 80));
  $('#pk-code').textContent = `${code}, ${p.nice}`; $('#pk-tog').textContent = cart[code] ? 'Remove from cart' : 'Add to cart'; $('#peek').hidden = false; }
$('#pk-x').onclick = () => $('#peek').hidden = true;
$('#pk-tog').onclick = () => { toggle(pkCode); $('#peek').hidden = true; };

// ---------- views ----------
const route = () => decodeURIComponent(location.hash.slice(1));
const footer = `<footer>
  <div class="fbig">Stick it. <em>Love it.</em></div>
  <div class="fgrid"><div><span class="lbl">Studio</span>Skin Lab is a sticker shop by Baiden Creatives in Accra. Questions, custom ideas or bulk orders for your class or office, just message us.</div>
  <div><span class="lbl">WhatsApp / Call</span><a class="num" href="https://wa.me/${WA}" target="_blank" rel="noopener">050 881 8758</a></div>
  <div><span class="lbl">Social</span><a class="num" href="https://www.instagram.com/${IG}/" target="_blank" rel="noopener" aria-label="Instagram ${IG}"><svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor"/></svg> @${IG}</a><a class="num" href="https://www.tiktok.com/@${TT}" target="_blank" rel="noopener" aria-label="TikTok ${TT}"><svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="currentColor"><path d="M19.6 7.1a5.7 5.7 0 0 1-3.8-1.5v8.1a5.7 5.7 0 1 1-5-5.65v3.05a2.7 2.7 0 1 0 2 2.6V2.5h3a5.6 5.6 0 0 0 3.8 2.8z"/></svg> @${TT}</a></div></div>
  <div class="fhelp"><a href="/contact/">Contact Skin Lab</a><a href="#help">Help centre</a><a href="#help">Track an order</a><a href="/care/">Care guide</a><a href="#saved">Saved</a><a href="#search">Search</a></div>
  <a class="bc" href="https://www.baidencreatives.org" target="_blank" rel="noopener"><span>A Baiden Creatives company</span><span>baidencreatives.org →</span></a></footer>`;
const HERO = [['p1-hacker-mode', 4, 6, 30], ['g1-gta-rockstar', 33, 3, 26], ['m2-spider-verse', 62, 5, 30], ['k1-sneakerhead-1', 8, 40, 24], ['v2-jdm-and-euro', 36, 34, 30], ['an1-anime-legends', 70, 38, 24],
  ['gen-z-girlies', 3, 70, 26], ['f1-club-crests-i', 30, 66, 26], ['p2-ai-vibe-coding', 57, 66, 30], ['d1-dark-street-art-1', 82, 72, 18], ['b1-moto-bike-life-1', 86, 10, 18], ['c1-marvel-chibis', 48, 18, 16]];

// category covers: the real printed sheets of that category, laid on a table like a product photo
function catGrid() {
  return `<div class="cats">${D.cats.map((c, ci) => { const ps = c.packs.map(id => PK[id]), lo = Math.min(...ps.map(p => p.p5 || p.price));
    return `<a class="catc" href="#${c.id}"><div class="table" style="--tb:${ps[0].bg}">${ps.slice(0, 2).reverse().map((p, i, a) => `<img src="${sh(p.id, 'sheets-xs')}" alt="${esc(p.nice)} sticker pack" width="${Math.round(p.sw * .3)}" height="${Math.round(p.sh * .3)}" ${ci < 4 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" style="--r:${[-5, 9][a.length - 1 - i]}deg;--x:${[-10, 24][a.length - 1 - i]}%">`).join('')}</div>
      <div class="cmeta"><span class="no">${String(ci + 1).padStart(2, '0')}</span><b>${esc(c.name)}${ps.some(p => p.new) ? '<i class="newb in">New</i>' : ''}</b><span>${c.packs.length} pack${c.packs.length > 1 ? 's' : ''} · from ${CUR}${lo}</span></div></a>`; }).join('')}</div>`;
}
function myOrders() {   // orders placed on this phone: one tap to their tracking page
  const os = (store.get('sl-orders', []) || []).filter(o => o && o.id).slice(0, 3); if (!os.length) return '';
  return `<div class="myo"><span class="lbl">Your orders</span>${os.map(o => `<a href="/o/${esc(o.id)}/"><b>${esc(o.id)}</b><span>${new Date(o.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} · ${CUR}${o.total}</span><i>Track →</i></a>`).join('')}</div>`; }
function lastOrder() {
  const l = store.get('sl-last', null); if (!l) return '';
  const pk = Object.entries(l.packs || {}).filter(([k]) => pkOf(k)), ns = Object.values(l.cart || {}).reduce((a, b) => a + b, 0);
  if (!pk.length && !ns) return '';
  const label = [...pk.map(([k, q]) => `${q > 1 ? q + '× ' : ''}${pkOf(k).label}`), ns ? `${ns} single sticker${ns > 1 ? 's' : ''}` : ''].filter(Boolean).join(', ');
  return `<button type="button" class="again" id="again"><span class="ic">↻</span><span><b>Order again</b><small>${esc(label)}</small></span><span class="go">Open</span></button>`;
}
// newest packs first on the home page, so nobody misses them
function pickFree(c, quiet) { freePick = c === 'skip' ? '' : freePick === c && !quiet ? '' : c; store.set('sl-free', freePick); buzz(); updBar();
  document.querySelectorAll('[data-free]').forEach(b => b.classList.toggle('on', b.dataset.free === freePick || b.dataset.free === 'skip' && !freePick));
  if (!quiet) toast(freePick ? 'Free sticker picked. It comes with your order.' : 'Free sticker skipped'); }
function freeStrip() { if (!FREE.length) return '';
  return `<div class="frees"><div class="fh"><span><b>Optional free sticker</b> if you'd like one</span><span class="lbl">free · or skip</span></div>
    <div class="fl">${FREE.map(x => `<button type="button" class="fc ${x.code === freePick ? 'on' : ''}" data-free="${x.code}" aria-label="Choose ${esc(x.name)}, free"><img src="free/${x.code}-s.webp" alt="" loading="lazy"><i>FREE</i></button>`).join('')}<button type="button" class="fc ${freePick ? '' : 'on'}" data-free="skip" aria-label="Skip free sticker"><span aria-hidden="true" style="font-size:22px">×</span><i>SKIP</i></button></div></div>`; }
function newDrops() {
  const TOP = ['p12-code-and-chaos', 'gz2-girls-who-code', 'an7-my-hero-academia', 'p11-database-backend', 'fc-lamine-yamal', 'fc-barca-crests', 'fc-messi', 'v5-bmw-m', 'an2-itachi', 'fc-hala-madrid', 'gr5-boss-girl', 'g7-pubg', 'an4-monkey-d-luffy', 'm3-spider-man', 'fc-madrid-squad', 'k3-nba-classics', 'q2-gen-z-ghana', 'q3-nasa-space'];
  const ps = [...D.packs.filter(p => p.drop), ...TOP.map(id => PK[id])].filter(Boolean);
  const xl = D.packs.filter(p => p.size === 'XL').slice(0, 4);
  const all = [...ps.slice(0, 6), ...xl.slice(0, 2), ...ps.slice(6), ...xl.slice(2)];
  if (!all.length) return '';
  return `<div class="drops"><div class="dh"><span class="lbl">New drops</span><span class="lbl">${all.length} new · swipe →</span></div>
    <div class="dl">${all.map(p => `<a class="dc" href="#${p.id}"><span class="di" style="--tb:${p.bg}"><img src="${sh(p.id, 'sheets-xs')}" alt="${esc(p.nice)}" loading="lazy" decoding="async"></span>
      <b>${esc(p.nice)}</b><small>${p.size === 'XL' ? `XL · ${CUR}${p.price}` : p.size === 'A3' ? `A3 · ${CUR}${p.price}` : `from ${CUR}${p.p5 || p.price}`}</small></a>`).join('')}</div></div>`;
}
// ---------- shop: product-first home. Every pack, skin and single sticker shares one card ----------
// A product: { key, kind: pack|skin|single, id, name, cat, img, price, note, href, design }
const SKCATN = { code: 'Code & Tech', anime: 'Anime', heroes: 'Heroes & Villains', art: 'Art & Abstract', girly: 'Girly & Cute', street: 'Street & Graffiti', cars: 'Cars', football: 'Football', gaming: 'Gaming', music: 'Music', nature: 'Nature', space: 'Space' };
const prodPack = p => ({ key: p.id, kind: 'pack', id: p.id, name: p.nice, cat: (CAT[p.cat] || {}).name || 'Stickers', catId: p.cat, img: sh(p.id, 'sheets-sm'), price: p.price, isNew: !!(p.new || p.drop),
  note: p.size === 'XL' ? 'XL lid sticker · about 18 cm' : p.size === 'A3' ? `A3 sheet · ${p.items.length} stickers` : `A4 sheet · ${p.items.length} stickers${p.a5 ? ` · A5 ${CUR}${p.p5}` : ''}`,
  href: '#' + p.id, design: `/design/?pack=${encodeURIComponent(p.id)}` });
const prodSkin = s => ({ key: 'skin~' + s[0], kind: 'skin', id: s[0], name: s[1], tags: (SKTAGX[s[0]] || (SKTAG[s[0]] ? [SKTAG[s[0]]] : [])), cat: SKCATN[SKTAG[s[0]]] || 'Laptop skin', catId: 'skins', img: `skins/${s[0]}-s.${IX}`, price: SKINP.S.price, from: 1, isNew: NEWSKIN.has(s[0]),
  note: 'Sized to your laptop', href: '#skin-' + s[0], design: `/design/?skin=${encodeURIComponent(s[0])}` });
const prodDecal = d => ({ key: 'dc~' + d[0], kind: 'decal', id: d[0], name: d[1], cat: ART, catId: 'art', img: `decals/${d[0]}-r.${IX}`, price: XP.decal, isNew: true,
  note: `${DKIND[d[2]]} · black or white`, href: '#decal-' + d[0], design: '#decal-' + d[0] });
const prodSingle = c => { const { p, it } = CODE[c]; return { key: 'one~' + c, kind: 'single', id: c, name: `${p.nice} · ${c}`, cat: (CAT[p.cat] || {}).name || 'Sticker', catId: 'singles', spr: [p, it], price: PRICE,
  note: 'Single sticker', href: '#' + p.id, design: `/design/?sticker=${encodeURIComponent(c)}` }; };
const shopPacks = () => D.packs.filter(p => !p.free && CAT[p.cat]);
const shopSkins = () => SKINS.filter(s => s[2] === 'photo');
const shopSingles = () => shopPacks().flatMap(p => p.items.slice(0, 2).map(it => it[0])).filter(c => CODE[c] && !isFree(c));
function prodCard(x, i = 9) {
  const pic = x.spr ? `<span class="pc-spr">${spr(x.spr[0], x.spr[1], 150)}</span>`
    : `<img src="${x.img}" alt="${esc(x.name)}" loading="${i < 8 ? 'eager' : 'lazy'}" ${i < 4 ? 'fetchpriority="high" ' : ''}decoding="async">`;
  const q = x.kind === 'single' ? cart[x.id] : packs[x.kind === 'skin' ? skinKey(x.id) : x.kind === 'decal' ? `dc~${x.id}~b` : x.id];
  const sv = x.kind === 'pack' ? x.id : x.kind === 'skin' ? 'sk:' + x.id : x.kind === 'decal' ? 'dc:' + x.id : '';
  return `<article class="pc ${x.kind === 'skin' ? 'is-skin' : x.kind === 'decal' ? 'is-art' : ''}" data-key="${esc(x.key)}">
    <div class="pc-im"><a class="pc-img" href="${x.href}" aria-label="${esc(x.name)}">${x.isNew && !TOPPICK.has(x.id) ? '<span class="pc-tag">New</span>' : TOPPICK.has(x.id) ? '<span class="pc-tag pc-hot">Top pick</span>' : ''}${pic}</a>${sv ? heart(sv, x.name) : ''}</div>
    <div class="pc-meta"><span class="pc-cat">${esc(x.cat)}</span><a class="pc-name" href="${x.href}">${esc(x.name)}</a>
      <div class="pc-row"><span class="pc-price">${x.from ? 'from ' : ''}${CUR}${x.price}</span><span class="pc-note">${esc(x.note)}</span></div></div>
    <div class="pc-act"><a class="pc-btn pc-design" href="${x.design}">${x.kind === 'decal' ? 'See it on a laptop' : 'Design on my laptop'}</a>
      <button type="button" class="pc-btn pc-add" data-add="${esc(x.key)}">${q ? `In cart (${q}) · add` : 'Add to cart'}</button></div></article>`;
}
const hasLap = () => { const d = store.get('sl-design3', null); return !!(d && d.scr) || allDesigns().length > 0; };
const myLap = () => { const d = store.get('sl-design3', null); if (d && d.scr) return { n: d.n, scr: d.scr }; const c = allDesigns()[0]; return c ? { n: c.name, scr: c.scr || 15 } : null; };
const mySkinZ = () => { const d = store.get('sl-design3', null), c = allDesigns()[0]; return d && d.scr ? skinFor(d.scr) : c ? c.skinSize || skinFor(c.scr || 15) : 'M'; };
const skinKey = id => `skin~${id}~${mySkinZ()}`;
function addProduct(key) {
  const [t, id] = key.startsWith('skin~') ? ['skin', key.slice(5)] : key.startsWith('one~') ? ['single', key.slice(4)] : key.startsWith('dc~') ? ['decal', key.slice(3)] : ['pack', key];
  let name;
  if (t === 'single') { if (!CODE[id]) return; cart[id] = Math.min((cart[id] || 0) + 1, 99); saveCart(); name = `Sticker ${id}`; }
  else if (t === 'skin') { if (!SKIN[id]) return; if (!hasLap()) { toast('Pick your laptop so the skin is cut to its size'); setTimeout(() => location.href = `/design/?skin=${encodeURIComponent(id)}`, 600); return; } const k = skinKey(id); setPack(k, (packs[k] || 0) + 1); name = `${SKIN[id][1]} skin`; }
  else if (t === 'decal') { if (!DEC[id]) return; const k = `dc~${id}~b`; setPack(k, (packs[k] || 0) + 1); name = `${DEC[id][1]} (black vinyl, change it in the cart)`; }
  else { if (!PK[id]) return; setPack(id, (packs[id] || 0) + 1); name = PK[id].nice; }
  buzz(); updBar();
  document.querySelectorAll(`.pc[data-key="${CSS.escape(key)}"] .pc-add`).forEach(b => { const q = t === 'single' ? cart[id] : packs[t === 'skin' ? skinKey(id) : t === 'decal' ? `dc~${id}~b` : id]; b.textContent = `In cart (${q}) · add`; b.classList.add('done'); setTimeout(() => b.classList.remove('done'), 900); });
  for (const s of ['#nv-cart', '#t-cart']) { const e = $(s); if (e) { e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); } }
  toast(`Added to cart: ${name}`);
}
let SHOPF = store.get('sl-shopf', 'all'), SHOPN = 24, HOME_CAP = 10;
const skinThemes = () => Object.entries(SKCATN).filter(([k]) => shopSkins().some(x => hasTag(x[0], k)));
const prodOfItem = x => !x ? null : x.type === 'pack' && PK[x.k] ? prodPack(PK[x.k]) : x.type === 'skin' && SKIN[x.k.slice(3)] ? prodSkin(SKIN[x.k.slice(3)]) : x.type === 'decal' && DEC[x.k.slice(3)] ? prodDecal(DEC[x.k.slice(3)]) : null;
// recently viewed: packs and skins this phone opened, newest first
const seen = k => store.set('sl-viewed', [k, ...(store.get('sl-viewed', []) || []).filter(x => x !== k)].slice(0, 12));
const viewed = (n = 4, skip) => (store.get('sl-viewed', []) || []).filter(k => k !== skip).map(k => prodOfItem(itemOf(k))).filter(Boolean).slice(0, n);
// Add to cart / Get this look work on every page that shows product cards
document.addEventListener('click', e => { const a = e.target.closest('[data-add]'); if (a) { e.preventDefault(); addProduct(a.dataset.add); return; } if (e.target.closest('[data-idea]')) { e.preventDefault(); openInspo(); } });
function shopList(f) {
  if (f === 'stick') return [...byRank(shopPacks().map(prodPack)), ...shopSingles().map(prodSingle)];
  if (f === 'skins') return byRank(shopSkins().map(prodSkin));
  if (f === 'art') return DECALS.map(prodDecal);
  if (f.startsWith('skin:')) return shopSkins().filter(x => hasTag(x[0], f.slice(5))).map(prodSkin);
  if (f === 'packs') return byRank(shopPacks().map(prodPack));
  if (f === 'singles') { setTimeout(() => { location.hash = 'stickers'; }, 0); return shopSingles().map(prodSingle); }   // the full single-sticker page
  if (CAT[f]) return CAT[f].packs.map(id => PK[id]).filter(Boolean).map(prodPack);
  // everything: the hand-picked best first (coding, Spider-Man, realistic skins), mixed so the eye keeps moving,
  // then the rest woven together (2 packs : 1 skin, Laptop Art every few rows), the plainest designs last
  const items = [...shopPacks().map(prodPack), ...shopSkins().map(prodSkin), ...DECALS.map(prodDecal)];
  const top = FEED.map(id => items.find(x => x.id === id)).filter(Boolean), last = FEED_LAST.map(id => items.find(x => x.id === id)).filter(Boolean);
  const used = new Set([...top, ...last]), rest = items.filter(x => !used.has(x)), ps = rest.filter(x => x.kind === 'pack'), ss = rest.filter(x => x.kind === 'skin'), ds = rest.filter(x => x.kind === 'decal'), mid = [];
  ps.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
  for (let i = 0, j = 0, k = 0; i < ps.length || j < ss.length || k < ds.length;) { for (let n = 0; n < 2 && i < ps.length; n++) mid.push(ps[i++]); if (j < ss.length) mid.push(ss[j++]); if (k < ds.length && (mid.length % 9 < 3 || (i >= ps.length && j >= ss.length))) mid.push(ds[k++]); }   // Laptop Art every few rows; never stalls
  const fresh = SKINS.filter(e => /^sk-/.test(e[0])).map(e => items.find(x => x.id === e[0])).filter(x => x && !used.has(x));
  return [...top.slice(0, TOPPICK.size), ...fresh, ...top.slice(TOPPICK.size), ...mid.filter(x => !fresh.includes(x)), ...last];
}
// the order people see on the home page: best first. Ids of packs and skins; anything not listed comes in the middle.
// top picks the owner chose: Spider-Man & hero skins, Code Languages I-III, sneakers and street art packs, and all the Laptop Art
const TOP_SKINS = ['ph-spidey-comics', 'ph-spidey-collage', 'ph-miles', 'ph-panther', 'ph-spidey-scrapbook', 'ph-avengers', 'ph-batman', 'ph-spider-logo', 'ph-marvel', 'ph-joker-ink', 'ph-bvs', 'ph-joker'];
const TOP_PACKS = ['p3-code-languages-1', 'k1-sneakerhead-1', 'd1-dark-street-art-1', 'p4-code-languages-2', 'k1-sneakerhead-2', 'd1-dark-street-art-2', 'p5-code-languages-3'];
const TOP_ART = ['dc-iron-blast', 'dc-goku-blast', 'dc-mickey-wink', 'dc-pennywise', 'dc-axe-chase', 'dc-stick-push', 'dc-minions', 'dc-panda-logo', 'dc-heartbeat', 'dc-mickey-pad'];
const TOPS = (() => { const out = []; for (let i = 0; i < 12; i++) { if (TOP_SKINS[i]) out.push(TOP_SKINS[i]); if (TOP_PACKS[i]) out.push(TOP_PACKS[i]); if (TOP_ART[i]) out.push(TOP_ART[i]); } return out; })();
// after the top picks: the rest of the best (coding, realistic skins, Marvel, anime, cars), then everything else
const FEED = [...TOPS, ...['ph-warrior-angel', 'ph-black-king-2', 'ph-spidey-comics', 'p10-stack-and-logos', 'ph-coding', 'p3-code-languages-1', 'ph-porsche93', 'm2-spider-verse', 'ph-cute-hacker', 'p1-hacker-mode',
  'ph-rose-gold-marble', 'p2-ai-vibe-coding', 'ph-spidey-collage', 'm1-marvel-avengers', 'ph-amg-red', 'p4-code-languages-2', 'ph-kali', 'g1-gta-rockstar',
  'ph-silver-butterflies', 'p6-dev-jokes-1', 'ph-miles', 'an5-one-piece', 'ph-peaky', 'p12-code-and-chaos', 'ph-circuit', 'c1-marvel-chibis',
  'ph-blue-neon-shards', 'p11-database-backend', 'ph-heisenberg', 'v1-car-badges', 'ph-gojo', 'p5-code-languages-3', 'ph-panther', 'k1-sneakerhead-1',
  'ph-code-reaper', 'p7-dev-jokes-2', 'ph-spidey-scrapbook', 'an1-anime-legends', 'ph-tanjiro', 'p9-dev-life', 'ph-avengers', 'c2-cartoon-chaos',
  'ph-galaxy', 'p8-dev-jokes-3', 'ph-jinx', 'an3-akatsuki', 'ph-joker-ink', 'f1-club-crests-i', 'ph-batman', 'gz2-girls-who-code',
  'ph-popbomb', 's1-street-culture', 'ph-starry', 'g3-gamer-mode', 'ph-waterfall', 'q2-gen-z-ghana', 'ph-coder-bomb', 'm4-spidey-pop',
  'ph-marvel', 'an4-monkey-d-luffy', 'ph-tech-logos', 'v2-jdm-and-euro', 'ph-spider-logo', 'k3-nba-classics', 'ph-mountains', 'g2-warzone-cod', 'ph-reality', 'an7-my-hero-academia'].filter(id => !TOPS.includes(id))];
const FEED_LAST = ['ph-stay-focused', 'ph-wasd', 'ph-panda', 'ph-graffiti', 'ph-girlpower', 'ph-heart-fluffy', 'ph-heart-pink', 'ph-pink', 'ph-rose',
  'emoji-mood', 'g8-ghost-chibi', 'g7-pubg', 's4-retro-tape', 'm3-spider-man', 'v4-bmw-real', 'fc-barca-squad', 'g10-fc-playstyles', 'xl-fc-mobile-mono', 'xl-gold-strength', 'xl-efootball',
  'fc-mobile-cards-1', 'fc-mobile-cards-2', 'fc-madrid-squad'];
const RANK = new Map([...FEED.map((id, i) => [id, i]), ...FEED_LAST.map((id, i) => [id, 1e4 + i])]), rankOf = x => RANK.has(x.id) ? RANK.get(x.id) : 5e3;
const TOPPICK = new Set(TOPS);
const byRank = list => list.map((x, i) => [x, i]).sort((a, b) => rankOf(a[0]) - rankOf(b[0]) || a[1] - b[1]).map(a => a[0]);
// cards between the products that invite people to make their own: placed after these positions in the home feed
const PROMOS = [[12, { t: 'Your laptop.<br><em>Your design.</em>', s: 'Pick your exact laptop, try any skin and stickers in 3D, see it before you buy.', a: 'Open Design Studio', h: '/design/', imgs: ['ph-spidey-comics', 'ph-porsche93', 'ph-coding'] }],
  [24, { t: 'Build your<br><em>own pack.</em>', s: 'Pick any of our stickers one by one. We print your picks together on your own named sheet.', a: 'Pick my stickers', h: '#stickers', imgs: ['ph-coding', 'ph-spidey-comics', 'ph-gojo'] }],
  [36, { t: 'Your photo,<br><em>on your laptop.</em>', s: 'Upload any picture and we print it as a skin cut to your model. Lid, keyboard, trackpad, bottom.', a: 'Use my picture', h: '/design/?upload=1', imgs: ['ph-rose-gold-marble', 'ph-silver-butterflies', 'ph-blue-neon-shards'] }],
  [60, { t: 'A free sticker<br><em>with every order.</em>', s: 'Pick it in your cart. Printed in Accra, ready for pickup or delivery.', a: 'Start designing', h: '/design/', imgs: ['ph-cute-hacker', 'ph-miles', 'ph-gojo'] }],
  [96, { t: 'Can’t find<br><em>your vibe?</em>', s: 'Tell us the idea. We design it, you approve it, we print it.', a: 'Send us your idea', idea: 1, imgs: ['ph-kali', 'ph-peaky', 'ph-amg-red'] }]];
function promoCard(p) {
  return `<article class="pc pc-promo"><div class="pp-pics">${p.imgs.map((id, i) => `<img src="skins/${id}-s.${IX}" alt="" loading="lazy" decoding="async" style="--i:${i}">`).join('')}</div>
    <div class="pp-txt"><b class="pp-t">${p.t}</b><span class="pp-s">${p.s}</span><a class="pp-a" href="${p.idea ? '#' : p.h}" ${p.idea ? 'data-idea="1"' : ''}>${p.a} →</a></div></article>`;
}
// the home gallery: everything at once (rendered in chunks as you scroll), filtered by the category chips and the search box
let SHOPQ = '', SHOPIO = null;
function shopMatches(list, q) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean); if (!words.length) return list;
  const keys = searchItems(q).map(x => x.type === 'skin' ? 'skin~' + x.k.slice(3) : x.type === 'decal' ? 'dc~' + x.k.slice(3) : x.k), order = new Map(keys.map((k, i) => [k, i]));
  const got = list.filter(x => order.has(x.key) || words.every(w => `${x.name} ${x.cat} ${x.note} ${x.id}`.toLowerCase().includes(w)));
  return SMART ? got.sort((a, b) => (order.has(a.key) ? order.get(a.key) : 1e4) - (order.has(b.key) ? order.get(b.key) : 1e4)) : got;
}
function shopGrid() {
  const base = shopList(SHOPF), found = shopMatches(base, SHOPQ), g = $('#g-grid'); let n = 0;
  const all = HOME_CAP && !SHOPQ ? found.slice(0, HOME_CAP) : found;
  if (HOME_CAP && !SHOPQ && found.length > HOME_CAP) setTimeout(() => { if (!g || g.querySelector('.b3-k[href="#search"]')) return; const more = document.createElement('div'); more.className = 'own-c'; more.style.cssText = 'grid-column:1/-1;text-align:center;padding:18px 0 6px'; more.innerHTML = `<a class="b3 b3-k" href="/shop/">More designs →</a>`; g.appendChild(more); }, 0);
  if (SHOPIO) SHOPIO.disconnect();
  $('#g-count').textContent = `${all.length} ${all.length === 1 ? 'design' : 'designs'}${SHOPQ ? ` for “${SHOPQ}”` : ''}`;
  { const old = $('#g-ans'); if (old) old.remove(); if (SHOPQ && SMART && all.length) $('#g-count').insertAdjacentHTML('beforebegin', `<div class="sm-ans" id="g-ans"><b>${esc(SMART.line)}</b>${SMART.top ? `<a class="btn y" href="/design/?skin=${encodeURIComponent(SMART.top.slice(3))}">See the top pick on ${SMART.lap ? 'my ' + esc(SMART.lap) : 'my laptop'} in 3D</a>` : ''}</div>`); }
  if (!all.length) { g.innerHTML = `<div class="pc-empty"><b>Nothing found${SHOPQ ? ` for “${esc(SHOPQ)}”` : ''}</b><span>Try another word or category, or <a href="#" data-idea="1">send us your idea</a> and we'll make it.</span></div>`; return; }
  g.innerHTML = ''; const promos = SHOPF === 'all' && !SHOPQ ? PROMOS : [], more = () => { g.insertAdjacentHTML('beforeend', all.slice(n, n + 24).map((x, i) => { const pr = promos.find(([at]) => at === n + i); return (pr ? promoCard(pr[1]) : '') + prodCard(x, n + i); }).join('')); n += 24; if (n >= all.length && SHOPIO) SHOPIO.disconnect(); };
  more(); const end = $('#g-end');
  if (n < all.length && end && 'IntersectionObserver' in window) { SHOPIO = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { more(); if (n < all.length) { SHOPIO.unobserve(end); SHOPIO.observe(end); } } }, { rootMargin: '1500px 0px' }); SHOPIO.observe(end); }   // re-observing re-checks, so loading never stalls
  else while (n < all.length) more();
}
function shopRow(id, title, sub, items, f) {
  if (!items.length) return '';
  return `<section class="srow" id="${id}"><div class="srow-h"><div><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div>${f ? `<button type="button" class="srow-all" data-f="${f}">View all</button>` : ''}</div>
    <div class="pgrid">${items.map(prodCard).join('')}</div></section>`;
}
function catRow(id, title, sub, items, f) {
  if (!items.length) return '';
  return `<section class="srow crow" id="${id}"><div class="srow-h"><div><h3>${esc(title)}</h3><p>${esc(sub)}</p></div>${items.length > 4 ? `<button type="button" class="srow-all" data-f="${esc(f)}">View all ${items.length}</button>` : ''}</div>
    <div class="pgrid">${items.slice(0, 4).map(prodCard).join('')}</div></section>`;
}
function categoryStickerItems(){return D.cats.map(c=>{const p=(c.packs||[]).map(id=>PK[id]).find(x=>x&&x.items&&x.items.length),it=p&&p.items.find(x=>!isFree(x[0])&&CODE[x[0]]);return p&&it?{category:c.name||c.id,pack:p,item:it}:null;}).filter(Boolean);}
function heroStickerCarousel(items){if(!items.length)return '';return `<section class="hero-warp" aria-label="One featured sticker from each category"><div class="hero-warp-stage" id="hero-warp-stage" tabindex="0" role="region" aria-label="Featured sticker carousel"><div class="hero-warp-ring" id="hero-warp-ring">${items.map((x,i)=>`<a class="hero-warp-card" href="#${esc(x.pack.id)}" style="--card-glow:${skinPalette([x.pack.cat])[0]};--card-deep:${skinPalette([x.pack.cat])[1]}" aria-label="${esc(x.category)}: ${esc(x.item[0])}"><span class="hero-warp-glass"></span><span class="hero-warp-top"><small>${esc(x.category)}</small><i>${String(i+1).padStart(2,'0')} / ${String(items.length).padStart(2,'0')}</i></span><span class="hero-warp-art">${spr(x.pack,x.item,170)}</span><span class="hero-warp-copy"><b>${esc(x.pack.nice||x.pack.name)}</b><small>${esc(x.pack.tag||'Laptop sticker')}</small></span></a>`).join('')}</div><div class="hero-warp-count" id="hero-warp-count">01 / ${String(items.length).padStart(2,'0')}</div><div class="hero-warp-controls"><button type="button" data-hero-step="-1" aria-label="Previous category sticker">←</button><button type="button" data-hero-step="1" aria-label="Next category sticker">→</button></div></div><p class="hero-warp-note">One sticker from every category · tap a card to shop that pack</p></section>`;}
function wireHeroStickerCarousel(items){const stage=$('#hero-warp-stage'),ring=$('#hero-warp-ring');if(!stage||!ring||!items.length)return()=>{};const cards=[...ring.querySelectorAll('.hero-warp-card')],n=cards.length;let active=0,timer=0,visible=true,startX=null;const mod=(a,m)=>((a%m)+m)%m,draw=()=>{cards.forEach((card,i)=>{const d=mod(i-active+n/2,n)-n/2,abs=Math.abs(d),x=d*Math.min(stage.clientWidth*.68,220),z=-abs*75;card.style.transform=`translate3d(${x}px,0,${z}px) rotateY(${d*-22}deg) rotateZ(${d*1.5}deg) scale(${Math.max(.78,1-abs*.055)})`;card.style.opacity=abs>2.5?'0':'1';card.style.zIndex=String(50-Math.round(abs*5));});$('#hero-warp-count').textContent=`${String(active+1).padStart(2,'0')} / ${String(n).padStart(2,'0')} · ${items[active].category}`;},set=i=>{active=mod(i,n);draw();},stop=()=>{if(timer){clearInterval(timer);timer=0;}},start=()=>{if(!timer&&visible&&!matchMedia('(prefers-reduced-motion: reduce)').matches)timer=setInterval(()=>set(active+1),3600);};const buttons=[...stage.querySelectorAll('[data-hero-step]')],handlers=buttons.map(b=>{const f=()=>{stop();set(active+Number(b.dataset.heroStep));start();};b.addEventListener('click',f);return f;}),down=e=>{startX=e.clientX;},move=e=>{if(startX===null)return;const dx=startX-e.clientX;if(Math.abs(dx)>24){stop();set(active+Math.round(dx/150));startX=e.clientX;}},up=()=>{if(startX!==null){startX=null;start();}};stage.addEventListener('pointerdown',down);stage.addEventListener('pointermove',move);stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);stage.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();set(active+1);}else if(e.key==='ArrowLeft'){e.preventDefault();set(active-1);}});const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)start();else stop();});io.observe(stage);draw();start();return()=>{stop();io.disconnect();stage.removeEventListener('pointerdown',down);stage.removeEventListener('pointermove',move);stage.removeEventListener('pointerup',up);stage.removeEventListener('pointercancel',up);buttons.forEach((b,i)=>b.removeEventListener('click',handlers[i]));};}
function skinWheelShowcase(list){if(!list.length)return '';return `<section class="skin-cosmos" id="skin-showcase" style="--skin-glow:#86dfca;--skin-deep:#173f45"><div class="skin-wheel-stage" id="skin-wheel-stage" tabindex="0" role="listbox" aria-label="Rotating wheel of nine featured laptop skins"><div class="skin-wheel-ring" id="skin-wheel-ring">${list.slice(0,9).map((s,i)=>{const [glow,deep]=skinPalette(s);return `<a class="skin-wheel-card" href="/design/?skin=${encodeURIComponent(s[0])}" data-title="${esc(s[1])}" aria-selected="${i===0}" aria-label="Preview ${esc(s[1])} in the laptop designer" style="--card-glow:${glow};--card-deep:${deep}"><span class="skin-wheel-face"><img src="skins/${s[0]}-s.${IX}" alt="${esc(s[1])} laptop skin" loading="lazy" draggable="false"><i class="skin-wheel-action">Try in 3D ↗</i></span></a>`;}).join('')}</div><div class="skin-wheel-label" id="skin-wheel-label">Skin Lab<br><b>nine looks</b></div><div class="skin-wheel-title" id="skin-wheel-title" aria-live="polite"></div><ol class="skin-wheel-index" id="skin-wheel-index">${list.slice(0,9).map((s,i)=>`<li><button type="button">${esc(s[1])}</button></li>`).join('')}</ol></div></section>`;}
function wireHomeSkinWheel(){const stage=$('#skin-wheel-stage'),ring=$('#skin-wheel-ring');if(!stage||!ring)return()=>{};const cards=[...ring.querySelectorAll('.skin-wheel-card')],count=cards.length;if(!count)return()=>{};const last=Math.max(count-1,0),clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v)),lerp=(a,b,t)=>a+(b-a)*t,rad=d=>d*Math.PI/180,bowAt=(drumDeg,bow)=>-bow*(1-Math.cos(rad(drumDeg))),place=(ringDeg,drumDeg,ringR,drumR,bow,m)=>`translateX(${m*bowAt(drumDeg,bow)}px) rotateZ(${(1-m)*ringDeg}deg) translateY(${-(1-m)*ringR}px) rotateX(${m*drumDeg}deg) translateZ(${m*drumR}px)`,CARD_H=.38,CARD_MAX_W=.34,CARD_RATIO=1.45,STEP=40,DRUM=2.22,LENS=2.7,RING_R=1.14,BOW=1.82,CULL=1.6,WHEEL_UNITS=900,DRAG_UNITS=420,SETTLE=140,EASE=.12;let turn=0,target=0,active=0,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,ref=0,settling=0,drag=null;const labelEl=$('#skin-wheel-label'),titleEl=$('#skin-wheel-title'),indexEl=$('#skin-wheel-index'),countEl=$('#skin-wheel-count'),prevBtn=$('#skin-wheel-prev'),nextBtn=$('#skin-wheel-next');const measure=()=>{const _r=stage.getBoundingClientRect();const w=stage.clientWidth||_r.width,h=stage.clientHeight||_r.height,cardW=Math.min(h*CARD_H*CARD_RATIO,w*CARD_MAX_W),cardH=cardW/CARD_RATIO,drumR=cardH*DRUM,ringR=cardH*RING_R,ringScale=count?clamp(((2*Math.PI*ringR)/count*.82)/(cardW||1),.16,1):1;return{cardW,cardH,ringR,ringScale,drumR,bow:cardH*BOW,depth:cardH*LENS,title:cardH*.124,index:cardH*.04};};let M=measure();stage.style.perspective=M.depth+'px';if(labelEl)labelEl.style.fontSize=M.title+'px';if(titleEl)titleEl.style.fontSize=M.title+'px';if(indexEl)indexEl.style.fontSize=M.index+'px';let rafId=0,lastM='';const paintFrame=()=>{const gap=target-turn;if(Math.abs(gap)<.0005)turn=target;else turn+=gap*(reduced?1:EASE);const t=turn,m=clamp(t,0,1),pos=Math.max(0,t-1);ring.style.transform=`translateZ(${-m*M.drumR}px)`;cards.forEach((card,i)=>{const d=i-pos,drumDeg=d*STEP;card.style.transform=place(d*(360/count),drumDeg,M.ringR,M.drumR,M.bow,m);card.style.opacity=m>.5&&Math.abs(d)>CULL?'0':'1';card.style.zIndex=String(Math.round(100-Math.abs(d)*2));const face=card.firstElementChild;if(face)face.style.transform=`scale(${lerp(M.ringScale,1,m)})`;});if(labelEl)labelEl.style.opacity=String(1-m);if(titleEl){titleEl.style.opacity=String(m);if(cards[active])titleEl.textContent=cards[active].dataset.title||'';}const near=clamp(Math.round(pos),0,last);if(near!==active){active=near;if(indexEl)[...indexEl.children].forEach((li,i)=>li.classList.toggle('on',i===active));if(countEl)countEl.textContent=`${String(active+1).padStart(2,'0')} / ${String(count).padStart(2,'0')}`;cards.forEach((c,i)=>c.toggleAttribute('aria-selected',i===active));}};const applyMetrics=()=>{const mk=M.cardW+'x'+M.cardH+'x'+M.ringScale;if(mk===lastM)return;lastM=mk;cards.forEach((card,i)=>{card.style.width=M.cardW+'px';card.style.height=M.cardH+'px';card.style.marginLeft=(-M.cardW/2)+'px';card.style.marginTop=(-M.cardH/2)+'px';});};const draw=()=>{cancelAnimationFrame(rafId);applyMetrics();const step=()=>{paintFrame();if(Math.abs(target-turn)>=.0005)rafId=requestAnimationFrame(step);else{rafId=0;turn=target;paintFrame();}};rafId=requestAnimationFrame(step);};const to=next=>{target=clamp(next,0,last+1);draw();};const onWheel=e=>{const next=target+e.deltaY/WHEEL_UNITS;if(next>0&&next<last+1)e.preventDefault();to(next);clearTimeout(settling);settling=setTimeout(()=>to(Math.round(target)),SETTLE);};stage.addEventListener('wheel',onWheel,{passive:false});const down=e=>{drag=e.clientY;stage.setPointerCapture?.(e.pointerId);},move=e=>{if(drag===null)return;to(target+(drag-e.clientY)/DRAG_UNITS);drag=e.clientY;},up=()=>{if(drag===null)return;drag=null;if(target>1)to(Math.round(target));},key=e=>{if(e.key==='ArrowDown'){e.preventDefault();to(Math.round(target)+1);}else if(e.key==='ArrowUp'){e.preventDefault();to(Math.round(target)-1);}};stage.addEventListener('pointerdown',down);stage.addEventListener('pointermove',move);stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);stage.addEventListener('keydown',key);const idxHook=[];if(indexEl)[...indexEl.children].forEach((li,i)=>{const b=li.firstElementChild||li,f=()=>to(i+1);b.addEventListener('click',f);idxHook.push([b,f]);});const pf=()=>to(Math.round(target)-1),nf=()=>to(Math.round(target)+1);if(prevBtn)prevBtn.addEventListener('click',pf);if(nextBtn)nextBtn.addEventListener('click',nf);const wheel=$('#sticker-wheel-track'),hook=[];if(wheel)app.querySelectorAll('[data-wheel]').forEach(b=>{const f=()=>wheel.scrollBy({left:+b.dataset.wheel*(wheel.clientWidth*.78),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});b.addEventListener('click',f);hook.push([b,f]);});const ro=new ResizeObserver(()=>{M=measure();stage.style.perspective=M.depth+'px';if(labelEl)labelEl.style.fontSize=M.title+'px';if(titleEl)titleEl.style.fontSize=M.title+'px';if(indexEl)indexEl.style.fontSize=M.index+'px';draw();});ro.observe(stage);draw();return()=>{cancelAnimationFrame(ref);clearTimeout(settling);ro.disconnect();stage.removeEventListener('wheel',onWheel);stage.removeEventListener('pointerdown',down);stage.removeEventListener('pointermove',move);stage.removeEventListener('pointerup',up);stage.removeEventListener('pointercancel',up);stage.removeEventListener('keydown',key);idxHook.forEach(([b,f])=>b.removeEventListener('click',f));if(prevBtn)prevBtn.removeEventListener('click',pf);if(nextBtn)nextBtn.removeEventListener('click',nf);hook.forEach(([b,f])=>b.removeEventListener('click',f));};}
function initWorksWheelSection(opts){
  const YELLOW_REST={glow:[1.0,0.82,0.14],deep:[0.44,0.30,0.03],ground:[0.045,0.035,0.012]};
  const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
  const lerp=(a,b,t)=>a+(b-a)*t;
  const rad=deg=>deg*Math.PI/180;
  const smoothstep=(e0,e1,x)=>{const t=clamp((x-e0)/(e1-e0),0,1);return t*t*(3-2*t);};
  const bowAt=(drumDeg,bow)=>-bow*(1-Math.cos(rad(drumDeg)));
  function extractSkinTileColors(imgEl){try{const cv=document.createElement('canvas');cv.width=32;cv.height=32;const ctx=cv.getContext('2d');ctx.drawImage(imgEl,0,0,32,32);const data=ctx.getImageData(0,0,32,32).data;let bestScore=-1,bestRgb=[1.0,0.82,0.14];for(let i=0;i<data.length;i+=4){if(data[i+3]<180)continue;const r=data[i]/255,g=data[i+1]/255,b=data[i+2]/255,max=Math.max(r,g,b),min=Math.min(r,g,b),sat=max>0?(max-min)/max:0,score=sat*1.6+max*0.7;if(score>bestScore&&max>0.22){bestScore=score;bestRgb=[r,g,b];}}return{glow:bestRgb,deep:bestRgb.map(c=>c*0.42),ground:bestRgb.map(c=>c*0.06)};}catch(e){return YELLOW_REST;}}
  const CARD_H=0.38,CARD_MAX_W=0.34,CARD_RATIO=1.45,STEP=40,DRUM=2.22,LENS=2.7,RING_R=1.14,BOW=1.82,TITLE_SCALE=0.124,INDEX_SCALE=0.04,CULL=1.6,WHEEL_UNITS=700,DRAG_UNITS=260,SETTLE=140,EASE=0.18;
  function placeDesktop(ringDeg,drumDeg,ringR,drumR,bow,m){return `translateX(${m*bowAt(drumDeg,bow)}px) rotateZ(${(1-m)*ringDeg}deg) translateY(${-(1-m)*ringR}px) rotateX(${m*drumDeg}deg) translateZ(${m*drumR}px)`;}
  function placeMobile(ringDeg,drumDeg,ringR,drumR,bow,m){const yaw=m*clamp(-drumDeg*0.18,-14,14),roll=m*clamp(drumDeg*0.08,-6,6);return `translate3d(${m*bowAt(drumDeg,bow)}px, ${-m*28}px, 0px) rotateZ(${(1-m)*ringDeg+roll}deg) translateY(${-(1-m)*ringR}px) rotateY(${yaw}deg) rotateX(${m*drumDeg}deg) translateZ(${m*drumR}px)`;}
  const MAC_3D_HTML='<div id="wwMac3D" style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:50;pointer-events:auto;cursor:grab;opacity:1;visibility:visible;transition:transform .35s ease;touch-action:none;user-select:none;"></div>';

  const MAC_HTML='<canvas id="wwMacCanvas" style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:50;opacity:1;visibility:visible;cursor:grab;touch-action:none;user-select:none;transition:transform .35s ease;"></canvas>';
  let section=document.getElementById('worksSection');
  if(!section){
    section=document.createElement('section');
    section.id='worksSection';
    section.setAttribute('aria-label','Skin Lab Featured Laptop Skins');
    section.style.cssText='position:relative;z-index:15;width:100vw;height:100vh;height:100dvh;margin:40px 0 0 calc(50% - 50vw);border:none;background:transparent;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;';
    section.innerHTML=`<header style="position:relative;z-index:30;padding-top:20px;display:flex;justify-content:center;pointer-events:none;">
  <button type="button" id="wwBrowseAll" class="ww-liquid-glass" style="pointer-events:auto;display:inline-flex;align-items:center;gap:8px;border-radius:999px;padding:8px 20px;font-size:12px;font-weight:500;color:rgba(255,255,255,0.95);cursor:pointer;"><span>Browse all skins</span><svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M3 9 9 3M4 3h5v5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
</header>
<div id="wwStage" tabindex="0" role="listbox" aria-label="Skin Lab Top 9" style="position:absolute;inset:0;cursor:grab;outline:none;touch-action:pan-y;user-select:none;"><div id="wwPivot" style="position:absolute;top:50%;left:50%;transform-style:preserve-3d;"></div></div>
<div id="wwRingLabel" style="pointer-events:none;position:absolute;inset:0;z-index:40;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;"><span style="font-family:'JetBrains Mono',monospace;font-size:10px;letter-spacing:0.28em;text-transform:uppercase;color:rgba(255,255,255,0.65);text-shadow:0 1px 12px rgba(0,0,0,.8);margin-bottom:4px;">TOP 9 COLLECTION</span><h2 id="wwRingHeading" style="font-family:'Instrument Serif',Georgia,serif;color:#fff;line-height:1;margin:0;text-shadow:0 6px 28px rgba(0,0,0,0.65);">SKIN LAB</h2></div>
<div id="wwSideTitle" style="pointer-events:none;position:absolute;top:50%;left:8%;transform:translateY(-50%);z-index:20;max-width:340px;opacity:0;"><span id="wwActiveCat" style="display:block;font-family:'JetBrains Mono',monospace;font-size:10px;letter-spacing:0.22em;text-transform:uppercase;color:rgba(255,255,255,0.7);margin-bottom:6px;"></span><h3 id="wwActiveTitle" style="font-family:'Instrument Serif',Georgia,serif;color:#fff;line-height:1.02;margin:0;text-shadow:0 4px 24px rgba(0,0,0,0.75);"></h3><button type="button" id="wwTry3d" class="ww-liquid-glass" style="pointer-events:auto;margin-top:16px;display:inline-flex;align-items:center;gap:6px;border-radius:999px;padding:6px 16px;font-size:11px;font-weight:500;color:#fff;cursor:pointer;"><span>Try in 3D</span></button></div>
<ol id="wwIndexList" style="list-style:none;margin:0;padding:0;position:absolute;top:7.5%;right:2.5%;z-index:30;text-align:right;line-height:1.75;"></ol>
<div id="wwMobileHud" style="display:none;pointer-events:none;position:absolute;left:16px;right:16px;bottom:126px;z-index:30;opacity:0;"><div class="ww-liquid-glass" style="pointer-events:auto;border-radius:16px;padding:12px 16px;display:flex;align-items:center;justify-content:space-between;gap:12px;"><div style="min-width:0;"><span id="wwMobCat" style="display:block;font-family:'JetBrains Mono',monospace;font-size:9px;letter-spacing:0.22em;text-transform:uppercase;color:rgba(255,255,255,0.65);"></span><h3 id="wwMobTitle" style="font-family:'Instrument Serif',Georgia,serif;font-size:24px;color:#fff;margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"></h3></div><button type="button" id="wwMobTry3d" class="ww-liquid-glass" style="flex-shrink:0;display:inline-flex;align-items:center;gap:6px;border-radius:999px;padding:8px 14px;font-size:11px;font-weight:500;color:#fff;cursor:pointer;"><span>Try in 3D</span></button></div></div>
<div id="wwMobRail" style="display:none;position:absolute;right:10px;top:50%;transform:translateY(-50%);z-index:30;flex-direction:column;align-items:flex-end;gap:8px;"></div>
<footer style="position:relative;z-index:30;padding:0 20px 20px;display:flex;flex-direction:column;align-items:center;gap:12px;pointer-events:none;"><div style="pointer-events:auto;display:inline-flex;align-items:center;gap:12px;"><button type="button" id="wwPrev" aria-label="Previous laptop skin" class="ww-liquid-glass" style="width:36px;height:36px;border-radius:999px;display:flex;align-items:center;justify-content:center;color:#fff;cursor:pointer;">‹</button><div class="ww-liquid-glass" style="border-radius:999px;padding:6px 16px;display:flex;align-items:center;gap:10px;font-family:'JetBrains Mono',monospace;font-size:11px;letter-spacing:0.12em;color:#fff;"><span id="wwCounter">00 / 09</span><span style="width:4px;height:4px;border-radius:999px;background:rgba(255,255,255,0.4);"></span><span id="wwMode" style="font-size:10px;text-transform:uppercase;color:rgba(255,255,255,0.65);">RING</span></div><button type="button" id="wwNext" aria-label="Next laptop skin" class="ww-liquid-glass" style="width:36px;height:36px;border-radius:999px;display:flex;align-items:center;justify-content:center;color:#fff;cursor:pointer;">›</button></div><div style="text-align:center;max-width:440px;"><p style="margin:0;font-size:12.5px;color:rgba(228,228,231,0.9);line-height:1.5;">Nine laptop skins, one by one. Turn the wheel to open the drum, or tap any skin to try it on your laptop in 3D.</p></div></footer>`;
    const anchor=(opts.mountAfterEl&&opts.mountAfterEl.isConnected)?opts.mountAfterEl:(document.getElementById('app')||document.body);anchor.insertAdjacentElement('afterend',section);
  }
    let items=[],turn=0,target=0,activeIdx=-1,metrics={},cardEls=[],faceEls=[],indexBtns=[],railPills=[],snapping=false,settleTimer=0;let disposed=false;let slapT0=0;const macAnim={id:null,t0:0},macDrag={on:false,startX:0,startRot:0,retTimer:0};let macRot=0,macRotTarget=0,macLastAlpha=-1,macLastSkin=null,macFrameToken=0;
  const mac3D={ok:false};let mac3DPromise=null,macCanvasEl=null;
  const stageEl=section.querySelector('#wwStage'),pivotEl=section.querySelector('#wwPivot');
  if(!section.querySelector('#wwMac3D'))section.insertAdjacentHTML('beforeend',MAC_3D_HTML);
  const mac3DEl=section.querySelector('#wwMac3D');
  if(!stageEl||!pivotEl)return{syncItems:()=>{}};
  const isEngaged=()=>Math.abs(section.getBoundingClientRect().top)<=28;
  const to=next=>{const last=Math.max(items.length-1,0);target=clamp(next,0,last+1);};
  const _cntEl=section.querySelector('#wwCounter');const dbg=_cntEl?_cntEl.parentElement:null;

  let imgOkCount=0,imgStatEl=null;
  const ensureImgStat=()=>{
    imgStatEl=section.querySelector('#wwImgStat');
    if(imgStatEl)return imgStatEl;
    const host=dbg||section.querySelector('#wwCounter')||section.querySelector('#wwMode')||section.querySelector('footer .ww-liquid-glass');
    if(!host)return null;
    imgStatEl=document.createElement('span');
    imgStatEl.id='wwImgStat';
    imgStatEl.style.cssText='margin-left:6px;opacity:.7;display:none';
    imgStatEl.textContent='img 0/'+items.length;
    const anchorTag=(host.tagName==='SPAN')?host:host.firstElementChild||null;
    if(anchorTag)anchorTag.insertAdjacentElement('afterend',imgStatEl);else host.appendChild(imgStatEl);
    return imgStatEl;
  };
  const updateImgStat=()=>{
    if(!imgStatEl&&!(imgStatEl=section.querySelector('#wwImgStat')))return;
    imgStatEl.textContent='img '+imgOkCount+'/'+items.length;
    imgStatEl.style.color=imgOkCount<items.length?'#ff6b6b':'#4ade80';
  };
  const imgProbeCache={};
  const probeSkinImg=(id,url)=>{
    const u=url||('skins/'+id+'.'+IX);
    if(imgProbeCache[u])return imgProbeCache[u];
    const guess='skins/'+id+'-s.'+IX;
    return imgProbeCache[u]=new Promise(ok=>{
      const i=new Image();
      if(/^https?:/.test(u))i.crossOrigin='anonymous';
      i.onload=()=>ok(true);
      i.onerror=()=>{if(u!==guess){const d=new Image();d.onload=()=>ok(true);d.onerror=()=>ok(false);d.src=guess;}else ok(false);};
      i.src=u;
    });
  };

  const DEMO_SKINS=[
    {id:'ph-gojo',title:'Gojo',category:'Anime',slug:'ph-gojo'},
    {id:'sk-pink-red-colour-flow-47q4',title:'Pink & Red Colour Flow',category:'Art',slug:'sk-pink-red-colour-flow-47q4'},
    {id:'sk-ember-red-graphic-pattern-s29t',title:'Ember & Red Graphic Pattern',category:'Art',slug:'sk-ember-red-graphic-pattern-s29t'},
    {id:'sk-pink-black-dark-artwork-7l7t',title:'Pink & Black Dark Artwork',category:'Art',slug:'sk-pink-black-dark-artwork-7l7t'},
    {id:'sk-sky-teal-night-artwork-4pxh',title:'Sky & Teal Night Artwork',category:'Art',slug:'sk-sky-teal-night-artwork-4pxh'},
    {id:'sk-blush-rose-graphic-pattern-t3t7',title:'Blush & Rose Graphic Pattern',category:'Art',slug:'sk-blush-rose-graphic-pattern-t3t7'},
    {id:'sk-mocha-red-graphic-pattern-85qt',title:'Mocha & Red Graphic Pattern',category:'Art',slug:'sk-mocha-red-graphic-pattern-85qt'},
    {id:'sk-black-purple-illustration-co-gtbc',title:'Black & Purple Illustration',category:'Art',slug:'sk-black-purple-illustration-co-gtbc'},
    {id:'sk-lemon-indigo-pattern-t4ta',title:'Lemon & Indigo Pattern',category:'Art',slug:'sk-lemon-indigo-pattern-t4ta'}
  ].map(s=>({...s,image:'skins/'+s.id+'-s.'+IX}));
  function syncItems(){try{
    let raw=(opts.getAdminSkins()||[]).filter(s=>s&&s.image).slice(0,9);
    if(!raw.length)raw=DEMO_SKINS;
    items=raw.map(s=>{const sk=s.id&&SKIN[s.id];return {...s,title:(sk&&sk[1])||s.title||s.slug||s.id,tilePalette:YELLOW_REST};});

    if(!pivotEl.querySelector('.ww-card'))pivotEl.innerHTML='';const ilEl=section.querySelector('#wwIndexList'),railEl=section.querySelector('#wwMobRail');if(ilEl)ilEl.innerHTML='';if(railEl)railEl.innerHTML='';
    cardEls=[];faceEls=[];indexBtns=[];railPills=[];activeIdx=-1;
    let shells=[...pivotEl.querySelectorAll('.ww-card')];
    if(!shells.length){items.forEach((item,i)=>{const shell=document.createElement('div');shell.className='ww-card';shell.style.cssText='position:absolute;backface-visibility:hidden;cursor:pointer;will-change:transform,opacity;';const face=document.createElement('span');face.style.cssText='display:block;width:100%;height:100%;border-radius:12px;overflow:hidden;position:relative;background:#141417;border:1px solid rgba(255,255,255,0.14);box-shadow:0 24px 50px -16px rgba(0,0,0,0.75);';const img=document.createElement('img');img.crossOrigin='anonymous';img.src=item.image;img.alt=item.title||'Laptop Skin';img.draggable=false;img.style.cssText='width:100%;height:100%;object-fit:cover;';face.appendChild(img);shell.appendChild(face);pivotEl.appendChild(shell);shells.push(shell);});}
    shells=shells.slice(0,items.length||shells.length);
    shells.forEach((shell,i)=>{
      const item=items[i]||{image:shell.querySelector('img').src,title:shell.dataset.title,slug:shell.dataset.id,category:'SKIN'};
      const img=shell.querySelector('img');
      if(img&&item.image)img.src=item.image;
      if(img)img.onload=()=>{item.tilePalette=extractSkinTileColors(img);};
      shell.addEventListener('click',()=>{if(turn<0.6)to(i+1);else if(i===activeIdx&&item.slug)opts.onOpenSkin3D(item);else to(i+1);});
      cardEls.push(shell);faceEls.push(shell.firstElementChild);
    });
    items.forEach((item,i)=>{
      const li=document.createElement('li'),btn=document.createElement('button');btn.type='button';btn.textContent=item.title;btn.style.cssText='background:none;border:none;color:rgba(255,255,255,0.45);cursor:pointer;padding:0;font:inherit;';btn.addEventListener('click',()=>to(i+1));li.appendChild(btn);if(ilEl)ilEl.appendChild(li);indexBtns.push(btn);
      const pill=document.createElement('button');pill.type='button';pill.style.cssText='height:6px;width:8px;border-radius:999px;border:none;background:rgba(255,255,255,0.3);cursor:pointer;transition:all 260ms ease;';pill.addEventListener('click',()=>to(i+1));if(railEl)railEl.appendChild(pill);railPills.push(pill);
    });
    computeMetrics();

    imgOkCount=0;
    ensureImgStat();
    updateImgStat();
    items.forEach(item=>{
      const url=(SKIN[item.id]&&SKIN[item.id][5])||('skins/'+item.id+'.'+IX);
      probeSkinImg(item.id,url).then(ok=>{item.imgOk=ok;if(ok)imgOkCount++;updateImgStat();});
    });
    }catch(err){try{dbg.textContent='ERR '+err.message;dbg.style.background='rgba(255,0,0,.7)';}catch(e){}}

  }
  const makeRoomEnv=T=>{
    const s=new T.Scene();
    const pl=(w,h,c,pos,rot)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:c,side:T.DoubleSide}));m.position.set(pos[0],pos[1],pos[2]);if(rot)m.rotation.set(rot[0],rot[1],rot[2]);s.add(m);return m;};
    pl(16,16,0xffffff,[0,14,0],[Math.PI/2,0,0]);
    pl(16,10,0xb9bcc2,[-8,5,0],[0,Math.PI/2,0]);
    pl(16,10,0xb9bcc2,[8,5,0],[0,-Math.PI/2,0]);
    pl(16,12,0x8f9298,[0,5,-8],[0,0,0]);
    pl(16,12,0xd8dade,[0,5,8],[0,Math.PI,0]);
    pl(16,16,0x2c2c31,[0,0,0],[-Math.PI/2,0,0]);
    return s;
  };
  let macLaps=null;
  const macLapData=async()=>{if(macLaps)return macLaps;const res=await fetch('/laptops3d.json');const j=await res.json();const ls=j.l||[];const l=ls.find(e=>e&&e[0]==='Apple'&&e[6]==='mac')||ls.find(e=>e&&e[0]==='Apple'&&e[5]==='mac');if(!l)throw new Error('no mac laptop');macLaps={w:l[3],d:l[4],t:l[5],col:(j.cols&&j.cols.silver)||'#c8cbd0'};return macLaps;};
  const ensureMac3D=()=>{if(mac3DPromise)return mac3DPromise;mac3DPromise=(async()=>{
    let THREE,RoomEnvironment;
    try{THREE=await import('/vendor/three/three.module.min.js');}catch(e){return null;}
    try{RoomEnvironment=(await import('/vendor/three/RoomEnvironment.js')).RoomEnvironment;}catch(e){RoomEnvironment=null;}
    try{
      const L=await macLapData();
      const LCOL={silver:L.col},col='silver';
      const w=L.w,d=L.d,T=L.t/10,tb=T*.58,tl=Math.max(.35,T*.38),r=1.1;
      const mobile=innerWidth<640;
      // ---- design helpers (design/index.html: rr, mulberry, grain, shade, drawApple, lidMark, isLight) ----
      const rr=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r);};
      const mulberry=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
      const GR={};const grain=(g,light)=>{const k=light?1:0;if(!GR[k]){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),r0=mulberry(7);x.fillStyle=light?'rgba(0,0,0,.025)':'rgba(255,255,255,.022)';for(let i=0;i<256*256/90;i++)x.fillRect(r0()*256,r0()*256,1.4,1.4);GR[k]=c;}return g.createPattern(GR[k],'repeat');};
      const shade=(hex,p)=>{const n=parseInt(hex.slice(1),16),f=v=>Math.max(0,Math.min(255,v+p*2.55))|0;return '#'+((f(n>>16)<<16)|(f(n>>8&255)<<8)|f(n&255)).toString(16).padStart(6,'0');};
      const drawApple=(g,cx,cy,s,col)=>{g.save();g.translate(cx,cy);g.scale(s/100,s/100);g.fillStyle=col;g.beginPath();
        g.moveTo(0,-18);g.bezierCurveTo(14,-34,44,-30,46,-2);g.bezierCurveTo(30,6,30,32,50,40);g.bezierCurveTo(42,58,30,72,16,72);
        g.bezierCurveTo(6,72,4,66,-6,66);g.bezierCurveTo(-16,66,-20,72,-30,72);g.bezierCurveTo(-48,72,-64,40,-62,12);g.bezierCurveTo(-60,-22,-30,-34,-12,-24);
        g.bezierCurveTo(-8,-22,-4,-20,0,-18);g.fill();g.beginPath();g.ellipse(6,-44,9,20,.7,0,7);g.fill();
        g.globalCompositeOperation='destination-out';g.beginPath();g.arc(60,18,18,0,7);g.fill();g.restore();};
      const lidMark=(g,W,H,light)=>drawApple(g,W/2,H/2,W*.075,light?'rgba(255,255,255,.75)':'rgba(255,255,255,.35)');
      const isLight=c=>['silver','starlight','gold','white','platinum','pink','beige','sage','mercury'].includes(c);
      const skinImgCache={},getSkinImg=(id,url)=>{const u=url||('skins/'+id+'.'+IX);if(skinImgCache[u])return skinImgCache[u];const guess='skins/'+id+'-s.'+IX;return skinImgCache[u]=new Promise(ok=>{const i=new Image();if(/^https?:/.test(u))i.crossOrigin='anonymous';i.onload=()=>ok(i);i.onerror=()=>{if(u!==guess){const d=new Image();d.onload=()=>ok(d);d.onerror=()=>ok(null);d.src=guess;}else ok(null);};i.src=u;});};
      // ---- shapes (design index.html 650-656 verbatim) ----
      const shapeRR=(w,d,r)=>{const s=new THREE.Shape(),x=-w/2,y=-d/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+d-r);s.quadraticCurveTo(x+w,y+d,x+w-r,y+d);s.lineTo(x+r,y+d);s.quadraticCurveTo(x,y+d,x,y+d-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s;};
      const SEG=mobile?5:10,CURV=mobile?6:10;
      const panel=(w,d,r,map,mat,seg=SEG)=>{const g=new THREE.ShapeGeometry(shapeRR(w,d,r),seg),p=g.attributes.position,uv=g.attributes.uv;
        for(let i=0;i<p.count;i++){const x=p.getX(i),z=-p.getY(i);p.setXYZ(i,x,0,z);const m=map(x,z);uv.setXY(i,m[0],1-m[1]);}
        g.computeVertexNormals();return new THREE.Mesh(g,mat);};
      const body=(w,d,h,r,mat)=>{const b=Math.min(.12,h/4),g=new THREE.ExtrudeGeometry(shapeRR(w-2*b,d-2*b,Math.max(.1,r-b)),{depth:h-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:4,curveSegments:CURV});
        g.rotateX(-Math.PI/2);g.translate(0,b,0);const m=new THREE.Mesh(g,mat);m.castShadow=true;m.receiveShadow=true;return m;};
      // ---- renderer (design initGL 722-730, adapted) ----
      const R=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
      R.setPixelRatio(Math.min(window.devicePixelRatio||1,mobile?1.25:1.5));
      R.toneMapping=THREE.NeutralToneMapping||THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
      R.shadowMap.enabled=!mobile;if(!mobile)R.shadowMap.type=THREE.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
      mac3DEl.appendChild(R.domElement);R.domElement.style.cssText='width:100%;height:100%;display:block;';
      const scene=new THREE.Scene();
      try{const pm=new THREE.PMREMGenerator(R);scene.environment=pm.fromScene(RoomEnvironment?new RoomEnvironment():makeRoomEnv(THREE),.04).texture;scene.environmentIntensity=.95;pm.dispose();}catch(e){try{const pm=new THREE.PMREMGenerator(R);scene.environment=pm.fromScene(makeRoomEnv(THREE),.04).texture;scene.environmentIntensity=1;pm.dispose();}catch(e2){}}
      const cam=new THREE.PerspectiveCamera(32,1,.5,800);
      if(mobile){scene.add(new THREE.HemisphereLight(0xffffff,0xd8d8d8,.85));const k=new THREE.DirectionalLight(0xffffff,1.1);k.position.set(-18,70,30);scene.add(k);}
      else{
        const key=new THREE.DirectionalLight(0xffffff,1.1);key.position.set(-18,70,30);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-45,right:45,top:45,bottom:-45});key.shadow.radius=14;key.shadow.blurSamples=20;scene.add(key);
        scene.add(new THREE.HemisphereLight(0xffffff,0xd8d8d8,.7));
        const rim=new THREE.DirectionalLight(0xffffff,.45);rim.position.set(40,20,-40);scene.add(rim);
        const floor=new THREE.Mesh(new THREE.CircleGeometry(80,64),new THREE.ShadowMaterial({opacity:.16}));floor.rotation.x=-Math.PI/2;floor.position.y=-.02;floor.receiveShadow=true;scene.add(floor);
      }
      // ---- textures (design mkTex) ----
      const mkTex=(w,h,tw=mobile?512:1024)=>{const c=document.createElement('canvas');c.width=tw;c.height=Math.round(tw*h/w);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;};
      const TX={lid:mkTex(w,d)};let BASE={};
      const dm=t=>new THREE.MeshStandardMaterial({map:t,roughness:.55,metalness:.15,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2});
      // ---- build (design build() 657-676, adapted) ----
      const mat=mobile?new THREE.MeshStandardMaterial({color:LCOL.silver,metalness:.6,roughness:.5}):new THREE.MeshPhysicalMaterial({color:LCOL.silver,metalness:.7,roughness:.38,clearcoat:.3});
      const lap=new THREE.Group();scene.add(lap);lap.scale.setScalar(1.5);
      const base=body(w,d,tb,r,mat);lap.add(base);
      const lid=new THREE.Group();lid.position.set(0,tb,-d/2);lap.add(lid);let lidA=0;
      const lb=body(w,d,tl,r,mat);lb.position.z=d/2;lid.add(lb);
      const lm=new THREE.MeshStandardMaterial({map:TX.lid,roughness:.55,metalness:.15,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,transparent:true,opacity:1});
      const lo=panel(w-.3,d-.3,r*.85,(x,z)=>[(w/2-.15-x)/(w-.3),(d/2-.15-z)/(d-.3)],lm);lo.position.y=tl+.005;lo.geometry.translate(0,0,d/2);lid.add(lo);
      const sc=panel(w-.3,d-.3,r*.85,(x,z)=>[(x+w/2-.15)/(w-.3),(d/2-.15-z)/(d-.3)],new THREE.MeshBasicMaterial({color:0x050505,toneMapped:false,side:THREE.DoubleSide}));sc.position.y=-.005;sc.geometry.translate(0,0,d/2);lid.add(sc);
      {const c=document.createElement('canvas');c.width=256;c.height=256;const g=c.getContext('2d'),gr=g.createLinearGradient(0,0,256,256);gr.addColorStop(0,'rgba(255,255,255,.22)');gr.addColorStop(.38,'rgba(255,255,255,.04)');gr.addColorStop(.4,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,256,256);
        const gl=panel(w-.3,d-.3,r*.85,(x,z)=>[(x+w/2)/w,(d/2-z)/d],new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,toneMapped:false,side:THREE.DoubleSide}));
        gl.position.y=-.012;gl.geometry.translate(0,0,d/2);lid.add(gl);}
      // ---- paint pipeline (design paintBase/paintNow/paint/paintQ, adapted to lid-only) ----
      let curSkinId='';
      async function paintSkin(g,id,W,H){
        let im=null;
        const relU='skins/'+encodeURIComponent(id)+(W>700?'':'-s')+'.'+IX, adminU=(typeof SKIN!=='undefined'&&SKIN[id]&&SKIN[id][5])||'';
        const urls=[relU]; if(adminU&&adminU!==relU)urls.push(adminU);
        for(const u of urls){
          try{if(window.createImageBitmap){const r=await fetch(u);if(r.ok){im=await createImageBitmap(await r.blob());if(im)break;}}}catch(e){}
          const i=await new Promise(ok=>{const x=new Image();x.crossOrigin='anonymous';x.onload=()=>ok(x);x.onerror=()=>ok(null);x.src=u;});
          if(i){im=i;break;}
        }
        g.fillStyle='#222';g.fillRect(0,0,W,H);
        if(im){const k=Math.max(W/im.width,H/im.height),w=im.width*k,h=im.height*k;g.drawImage(im,(W-w)/2,(H-h)/2,w,h);return true;}
        try{const art=await skinArt(id,W,H);if(art){const k=Math.max(W/art.width,H/art.height);g.drawImage(art,(W-art.width*k)/2,(H-art.height*k)/2,art.width*k,art.height*k);return true;}}catch(e){}
        return false;
      }
      async function paintBase(s){
        const c=BASE[s]||(BASE[s]=document.createElement('canvas'));if(c.width!==TX[s].image.width||c.height!==TX[s].image.height){c.width=TX[s].image.width;c.height=TX[s].image.height;}
        const g=c.getContext('2d'),W=c.width,H=c.height,base=LCOL.silver,light=isLight(col);
        const lg=g.createLinearGradient(0,0,W,H);lg.addColorStop(0,base);lg.addColorStop(.6,shade(base,light?-8:7));lg.addColorStop(1,base);
        g.fillStyle=lg;g.fillRect(0,0,W,H);
        if(s==='lid'){if(curSkinId)await paintSkin(g,curSkinId,W,H);else lidMark(g,W,H,light);}
      }
      function paintNow(s){if(!BASE[s])return;const old=TX[s].image;TX[s].image=BASE[s];BASE[s]=old;TX[s].needsUpdate=true;kick();}
      async function paint(s){await paintBase(s);paintNow(s);}
      const PQ={};
      function paintQ(s){const q=PQ[s]||(PQ[s]={run:false,again:false});if(q.run){q.again=true;return;}q.run=true;paint(s).finally(()=>{q.run=false;if(q.again){q.again=false;paintQ(s);}});}
      // ---- render loop: dirty-flag + rAF, paused off-screen (design kick/idle pattern) ----
      let dirty=true,raf=0,visible=true;
      const kick=()=>{dirty=true;R.shadowMap.needsUpdate=true;};
      const loop=now=>{raf=requestAnimationFrame(loop);if(!visible||!dirty)return;dirty=false;R.render(scene,cam);};
      raf=requestAnimationFrame(loop);
      const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)kick();});io.observe(section);mac3D.io=io;
      const vis=()=>{if(!document.hidden)kick();};document.addEventListener('visibilitychange',vis);
      // ---- camera fit: containment (scale 1.5, lid fully open 112deg) ----
      const fitDist=()=>{
        const S=1.5,open=rad(112),lidTopY=tb+tl*Math.cos(open)+d*Math.sin(open),lidTopZ=-d/2-tl*Math.sin(open)+d*Math.cos(open);
        const R=Math.max(Math.hypot(w,d)/2,Math.hypot(w/2,lidTopY,lidTopZ))*S,f=Math.tan(cam.fov*Math.PI/360);
        return R/f*1.03;
      };
      const placeCam=()=>{cam.aspect=Math.max(.25,(mac3DEl.clientWidth||1)/(mac3DEl.clientHeight||1));cam.updateProjectionMatrix();cam.position.set(0,.4,-1).normalize().multiplyScalar(fitDist());cam.lookAt(0,d*.28,0);};
      const resize=()=>{const rect=mac3DEl.getBoundingClientRect();if(rect.width<10||rect.height<10)return;R.setPixelRatio(Math.min(window.devicePixelRatio||1,innerWidth<640?1.25:1.5));R.setSize(Math.round(rect.width),Math.round(rect.height),false);placeCam();kick();};
      const ro=new ResizeObserver(resize);ro.observe(mac3DEl);mac3D.ro=ro;resize();
      // ---- controls (design setLid) ----
      const setLid=a=>{lidA=a;lid.rotation.x=-a*Math.PI/180;kick();};
      let lastSkin=null,lastAlphaQ=-1;
      const setLidSkin=(id,alpha)=>{
        const a=clamp(alpha==null?1:alpha,0,1),q=Math.round(a*20)/20;
        if(id!==lastSkin){lastSkin=id;curSkinId=id||'';paintQ('lid');
          if(id)getSkinImg(id,(SKIN[id]&&SKIN[id][5])||'').then(()=>{if(id===lastSkin)paintQ('lid');});}
        if(q!==lastAlphaQ){lastAlphaQ=q;lm.opacity=a;kick();}
      };
      const preloadSkin=id=>{if(id)getSkinImg(id,(SKIN[id]&&SKIN[id][5])||'').then(()=>{});};
      const setYaw=deg=>{lap.rotation.y=rad(deg);kick();};
      const setLidAngle=deg=>setLid(clamp(deg,0,180));
      paintQ('lid');
      Object.assign(mac3D,{ok:true,R,scene,cam,lap,lid,lm,lidTex:TX.lid,setYaw,setLidSkin,setLidAngle,preloadSkin,kick,lidAngle:0,resize});window.__wwMac3D=mac3D;
      return mac3D;
    }catch(e){return null;}
  })();return mac3DPromise;};

  function computeMetrics(){
    if(!stageEl)return;
    const w=stageEl.clientWidth,h=stageEl.clientHeight,isMobile=w<640,count=items.length||9;
    const cardW=isMobile?Math.min(h*0.30*CARD_RATIO,w*0.66):Math.min(h*CARD_H*CARD_RATIO,w*CARD_MAX_W);
    const cardH=cardW/CARD_RATIO,drumR=cardH*DRUM,ringR=cardH*RING_R;
    const ringScale=clamp((((2*Math.PI*ringR)/count)*0.82)/(cardW||1),0.16,1);
    metrics={w,h,isMobile,cardW,cardH,ringR,ringScale,drumR,bow:isMobile?cardH*0.58:cardH*BOW,depth:cardH*LENS};
    stageEl.style.perspective=`${metrics.depth}px`;
    const rh=$('wwRingHeading'),at=$('wwActiveTitle'),il=$('wwIndexList'),std=$('wwSideTitle'),mh=$('wwMobileHud'),mr=$('wwMobRail');
    if(rh)rh.style.fontSize=`${cardH*TITLE_SCALE*1.25}px`;
    if(at)at.style.fontSize=`${cardH*TITLE_SCALE}px`;
    if(il)il.style.fontSize=`${cardH*INDEX_SCALE}px`;
    if(std)std.style.display=isMobile?'none':'block';
    if(il)il.style.display=isMobile?'none':'block';
    if(mh)mh.style.display=isMobile?'flex':'none';
    if(mr)mr.style.display=isMobile?'flex':'none';
    cardEls.forEach(el=>{el.style.width=`${cardW}px`;el.style.height=`${cardH}px`;el.style.marginLeft=`${-cardW/2}px`;el.style.marginTop=`${-cardH/2}px`;});
    if(mac3DEl){const mw=Math.round(metrics.cardW*1.9),mh=Math.round(metrics.cardH*2.6);mac3DEl.style.width=`${mw}px`;mac3DEl.style.height=`${mh}px`;if(mac3D.ok)mac3D.resize();}
    if(macCanvasEl){macCanvasEl.height=Math.round(metrics.cardH*1.2);macCanvasEl.width=Math.round(macCanvasEl.height*675/900);macCanvasEl.style.width=`${macCanvasEl.width}px`;macCanvasEl.style.height=`${macCanvasEl.height}px`;}
  }
  const easeOut=t=>1-Math.pow(1-clamp(t,0,1),3);
  const LID_REGION={x:0.04,y:0.12,w:0.92,h:0.62};
  const LOGO_CUT={cx:0.5,cy:0.30,r:0.045};
  const macPhotoSrc=()=>"laptops/apple-1."+IX;
  let macPhotoImg=null,macPhotoLoading=false;
  const ensureMacPhoto=()=>{if(macPhotoImg||macPhotoLoading)return;macPhotoLoading=true;const im=new Image();im.onload=()=>{macPhotoImg=im;};im.onerror=()=>{};im.src=macPhotoSrc();};
  const paintMacFallback=(g,W,H)=>{const lg=g.createLinearGradient(0,0,W,H);lg.addColorStop(0,"#e8eaee");lg.addColorStop(.55,"#b9bdc4");lg.addColorStop(1,"#d6d8dd");g.fillStyle=lg;g.fillRect(0,0,W,H);};
  const drawMacFrame=async p=>{
    const c=macCanvasEl;if(!c)return;const token=++macFrameToken;const g=c.getContext("2d"),W=c.width,H=c.height;
    ensureMacPhoto();
    if(macPhotoImg){try{g.drawImage(macPhotoImg,0,0,W,H);}catch(e){paintMacFallback(g,W,H);}}
    else paintMacFallback(g,W,H);
    if(token!==macFrameToken)return;
    let alpha=0,yOff=0,id=null;
    if(p!=null){id=macAnim.id;const eo=easeOut(p);yOff=(1-eo)*H;alpha=1;}
    else{const pos=Math.max(0,turn-1),dist=Math.abs(pos-Math.round(pos)),near=clamp(Math.round(pos),0,Math.max(items.length-1,0));alpha=dist<=0.22?clamp(1-(dist-0.22)/0.22,0,1):0;if(items[near])id=items[near].id;}
    if(id&&alpha>0.01){
      try{
        const art=await skinArt(id,W,H);if(token!==macFrameToken)return;
        const lx=LID_REGION.x*W,ly=LID_REGION.y*H,lw=LID_REGION.w*W,lh=LID_REGION.h*H,lr=Math.min(lw,lh)*0.055;
        const off=document.createElement("canvas");off.width=W;off.height=H;const og=off.getContext("2d");
        rr(og,lx,ly,lw,lh,lr);og.clip();og.drawImage(art,lx,ly+yOff,lw,lh);
        og.globalCompositeOperation="destination-out";og.beginPath();og.arc(W*LOGO_CUT.cx,H*LOGO_CUT.cy,W*LOGO_CUT.r,0,7);og.fill();
        g.save();g.globalAlpha=alpha;g.drawImage(off,0,0);g.restore();g.globalAlpha=1;
      }catch(e){}
    }
    {const lx=LID_REGION.x*W,ly=LID_REGION.y*H,lw=LID_REGION.w*W,lh=LID_REGION.h*H,lr=Math.min(lw,lh)*0.055;
      g.save();rr(g,lx,ly,lw,lh,lr);g.clip();g.shadowColor="rgba(0,0,0,.45)";g.shadowBlur=Math.max(4,W*0.014);g.strokeStyle="rgba(0,0,0,.30)";g.lineWidth=Math.max(1,W*0.0025);rr(g,lx,ly,lw,lh,lr);g.stroke();g.restore();}
  };
  const paintMac=skinId=>{const now=performance.now();macAnim.id=skinId;macAnim.t0=now;macLastAlpha=-1;drawMacFrame(0);};
  const onWheel=e=>{
    const count=items.length;if(disposed||!count||!section.isConnected)return;const last=count-1,rect=section.getBoundingClientRect(),vh=window.innerHeight,dy=e.deltaY;if(target>=last+1&&dy>0)return;
    if(dy>0&&rect.top>0&&rect.top<vh*0.55&&target<last+0.9){e.preventDefault();if(!snapping){snapping=true;section.scrollIntoView({behavior:'smooth',block:'start'});setTimeout(()=>snapping=false,420);}to(target+dy/WHEEL_UNITS);clearTimeout(settleTimer);settleTimer=setTimeout(()=>to(target>0.5?(target>last+0.5?last+1:Math.round(target)):0),SETTLE);return;}
    if(dy<0&&rect.top<0&&rect.bottom>vh*0.45&&target>0.01){e.preventDefault();if(!snapping){snapping=true;section.scrollIntoView({behavior:'smooth',block:'start'});setTimeout(()=>snapping=false,420);}to(target+dy/WHEEL_UNITS);clearTimeout(settleTimer);settleTimer=setTimeout(()=>to(target>0.5?(target>last+0.5?last+1:Math.round(target)):0),SETTLE);return;}
    if(isEngaged()&&((dy>0&&target<last+0.9)||(dy<0&&target>0.005))){e.preventDefault();to(target+dy/WHEEL_UNITS);clearTimeout(settleTimer);settleTimer=setTimeout(()=>to(target>0.5?(target>last+0.5?last+1:Math.round(target)):0),SETTLE);}
  };
  window.addEventListener('wheel',onWheel,{passive:false});
  let tY=0,tT=0;
  const onTouchStart=e=>{if(!section.isConnected)return;tY=e.touches[0].clientY;tT=target;};
  const onTouchMove=e=>{
    const count=items.length;if(disposed||!count||!section.isConnected)return;const last=count-1,rect=section.getBoundingClientRect(),vh=window.innerHeight,dy=tY-e.touches[0].clientY;
    const near=rect.top>-vh*0.5&&rect.top<vh*0.6;
  if(target>=last+1&&dy>0)return;
    const canDown=dy>0&&target<last+0.9,canUp=dy<0&&target>0.005;
    if(near&&(canDown||canUp)&&(isEngaged()||(dy>0&&rect.top>0&&rect.top<vh*0.55)||(dy<0&&rect.top<0&&rect.bottom>vh*0.45))){
      e.preventDefault();
      if(!isEngaged()&&!snapping){snapping=true;section.scrollIntoView({behavior:'smooth',block:'start'});setTimeout(()=>snapping=false,420);}
      to(tT+dy/DRAG_UNITS);
    }
  };
  const onTouchEnd=()=>{clearTimeout(settleTimer);const l=Math.max(items.length-1,0);settleTimer=setTimeout(()=>to(target>0.5?(target>l+0.5?l+1:Math.round(target)):0),SETTLE);};
  window.addEventListener('touchstart',onTouchStart,{passive:true});
  window.addEventListener('touchmove',onTouchMove,{passive:false});
  window.addEventListener('touchend',onTouchEnd,{passive:true});
  function tick(){
    requestAnimationFrame(tick);
    const $=id=>section.querySelector('#'+id);
    const count=items.length;if(disposed||!section.isConnected)return;if(!count||!metrics.h){if(!metrics.h)computeMetrics();if(!count||!metrics.h)return;}{const rr0=section.getBoundingClientRect();if(rr0.bottom<-400||rr0.top>innerHeight+400)return;}
    const last=count-1,gap=target-turn;
    turn=Math.abs(gap)<0.0005?target:turn+gap*EASE;
    const m=clamp(turn,0,1),pos=Math.max(0,turn-1);
    const drum=m>0.45;
    if(mac3D.ok&&!macDrag.on){macRot+=-macRot*0.07;if(Math.abs(macRot)<0.1)macRot=0;}
    if(pivotEl)pivotEl.style.transform=`translateZ(${-m*metrics.drumR}px)`;
    for(let i=0;i<count;i++){
      const d=i-pos,drumDeg=d*STEP,card=cardEls[i];
      if(card){card.style.transform=metrics.isMobile?placeMobile(d*(360/count),drumDeg,metrics.ringR,metrics.drumR,metrics.bow,m):placeDesktop(d*(360/count),drumDeg,metrics.ringR,metrics.drumR,metrics.bow,m);card.style.opacity=(drum&&Math.abs(d)<0.15||m>0.5&&Math.abs(d)>CULL)?'0':'1';card.style.visibility=drum&&Math.abs(d)<0.15?'hidden':'visible';card.style.zIndex=String(Math.round(100-Math.abs(d)*2));}
      if(faceEls[i])faceEls[i].style.transform=`scale(${lerp(metrics.ringScale,1,m)})`;
    }
    const rl=$('wwRingLabel');if(rl)rl.style.opacity=String(1-m);
    const st=$('wwSideTitle');if(st)st.style.opacity=String(m);
    const mh=$('wwMobileHud');if(mh)mh.style.opacity=String(m);
    const near=clamp(Math.round(pos),0,last),isDrum=drum;
    const modeEl=$('wwMode');if(modeEl)modeEl.textContent=isDrum?'DRUM':'RING';
    const ctrEl=$('wwCounter');if(ctrEl)ctrEl.textContent=isDrum?`${String(near+1).padStart(2,'0')} / ${String(count).padStart(2,'0')}`:`00 / ${String(count).padStart(2,'0')}`;
    if(mac3DEl){
      const macScale=0.55+0.45*Math.min(1,Math.max(0,(m-0.1)/0.55));
      if(mac3D.ok){
        mac3D.lap.scale.setScalar(1.5+(target>=last+1?0:0.06*Math.sin(Math.min(1,(performance.now()-slapT0)/320)*Math.PI)));
        mac3D.setYaw(macRot);
        const targetLid=0+112*smoothstep(0.12,0.65,m);
        mac3D.lidAngle+=(targetLid-mac3D.lidAngle)*0.12;
        mac3D.setLidAngle(mac3D.lidAngle);
        mac3DEl.style.transform=`translate(-50%,-50%) scale(${macScale})`;
        const cur=items[near];
        if(cur){
          const now=performance.now(),animOn=macAnim.id===cur.id&&now<macAnim.t0+480;
          if(animOn){mac3D.setLidSkin(cur.id,(now-macAnim.t0)/480);macLastAlpha=-1;}
          else{mac3D.setLidSkin(cur.id,drum?1:0);}
        }
      }else if(macCanvasEl){
        macCanvasEl.style.transform=`translate(-50%,-50%) scale(${macScale}) rotateY(${macRot}deg)`;
        const cur=items[near];
        if(cur){
          const now=performance.now(),animOn=macAnim.id===cur.id&&now<macAnim.t0+480;
          if(animOn){drawMacFrame((now-macAnim.t0)/480);macLastAlpha=-1;}
          else{const dist=Math.abs(pos-Math.round(pos)),alpha=dist<=0.22?clamp(1-(dist-0.22)/0.22,0,1):0;if(alpha!==macLastAlpha||cur.id!==macLastSkin){macLastAlpha=alpha;macLastSkin=cur.id;drawMacFrame(null);}}
        }
      }
    }

    if(near!==activeIdx){
      activeIdx=near;const item=items[activeIdx],label=`${(item.category||'SKIN').toUpperCase()} · ${String(activeIdx+1).padStart(2,'0')}`;
      const ac=$('wwActiveCat'),at=$('wwActiveTitle'),mc=$('wwMobCat'),mt=$('wwMobTitle');
      if(ac)ac.textContent=label;if(at)at.textContent=item.title;if(mc)mc.textContent=label;if(mt)mt.textContent=item.title;
      indexBtns.forEach((b,idx)=>{b.style.color=idx===activeIdx?'#fff':'rgba(255,255,255,0.45)';});
      railPills.forEach((p,idx)=>{p.style.width=idx===activeIdx?'24px':'8px';p.style.background=idx===activeIdx?'#fff':'rgba(255,255,255,0.3)';});
      slapT0=performance.now();
      paintMac(item.id);
      if(mac3D.ok){mac3D.preloadSkin(item.id);const nx=items[Math.min(near+1,last)];if(nx)mac3D.preloadSkin(nx.id);}
    }
    const activeSkin=items[near];
    opts.setGlassTilesPalette((m>0.25||isEngaged())&&activeSkin?activeSkin.tilePalette:YELLOW_REST);
  }
  stageEl.addEventListener('pointerdown',e=>{if(e.button>0)return;stageEl.setPointerCapture?.(e.pointerId);stageEl.dataset.drag=JSON.stringify({y:e.clientY,p:target});stageEl.style.cursor='grabbing';});
  stageEl.addEventListener('pointermove',e=>{if(!stageEl.dataset.drag)return;const d=JSON.parse(stageEl.dataset.drag);to(d.p+(d.y-e.clientY)/DRAG_UNITS);});
  const endDrag=()=>{delete stageEl.dataset.drag;stageEl.style.cursor='grab';if(target>1)to(Math.round(target));};
  stageEl.addEventListener('pointerup',endDrag);stageEl.addEventListener('pointercancel',endDrag);
  const bindMacDrag=el=>{
    el.addEventListener('pointerdown',e=>{if(e.button>0)return;e.stopPropagation();el.setPointerCapture?.(e.pointerId);macDrag.on=true;macDrag.startX=e.clientX;macDrag.startRot=macRot;clearTimeout(macDrag.retTimer);el.style.transition='none';el.style.cursor='grabbing';});
    el.addEventListener('pointermove',e=>{if(!macDrag.on)return;macRot=macDrag.startRot+(e.clientX-macDrag.startX)*0.45;});
    const endMacDrag=()=>{if(!macDrag.on)return;macDrag.on=false;macRotTarget=0;clearTimeout(macDrag.retTimer);macDrag.retTimer=setTimeout(()=>{el.style.transition='transform .35s ease';el.style.cursor='grab';},400);};
    el.addEventListener('pointerup',endMacDrag);el.addEventListener('pointercancel',endMacDrag);
  };
  if(mac3DEl)bindMacDrag(mac3DEl);
  const bootMac=()=>{ensureMac3D().then(ok=>{if(ok){computeMetrics();}else{mac3DEl.style.display='none';}});};
  const macBootIO=new IntersectionObserver(([e])=>{if(e.isIntersecting){macBootIO.disconnect();bootMac();}},{rootMargin:'800px 0px'});macBootIO.observe(section);
  const _btn=(sel,fn)=>{const el=section.querySelector(sel);if(el)el.addEventListener('click',fn);};
  _btn('#wwPrev',()=>to(target<=1?0:Math.round(target)-1));
  _btn('#wwNext',()=>to(target<0.5?1:Math.round(target)+1));
  _btn('#wwTry3d',()=>items[activeIdx]&&opts.onOpenSkin3D(items[activeIdx]));
  _btn('#wwMobTry3d',()=>items[activeIdx]&&opts.onOpenSkin3D(items[activeIdx]));
  _btn('#wwBrowseAll',opts.onBrowseAll);
  window.addEventListener('resize',computeMetrics);
  const dispose=()=>{
    if(disposed)return;disposed=true;
    try{window.removeEventListener('wheel',onWheel)}catch(e){}
    try{window.removeEventListener('touchstart',onTouchStart)}catch(e){}
    try{window.removeEventListener('touchmove',onTouchMove)}catch(e){}
    try{window.removeEventListener('touchend',onTouchEnd)}catch(e){}
    try{window.removeEventListener('resize',computeMetrics)}catch(e){}
    try{if(mac3D.ok){if(mac3D.io)mac3D.io.disconnect();if(mac3D.ro)mac3D.ro.disconnect();mac3D.R.dispose();mac3D.scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m.map)m.map.dispose();m.dispose();});}});}}catch(e){}
    try{section.remove()}catch(e){}
  };
  syncItems();
  requestAnimationFrame(tick);
  return{syncItems,dispose};
}

let glassCleanup=null,heroStickerCleanup=null,homeSkinWheelCleanup=null,worksCleanup=null; let _heavyGen=0;
function initGlassHero(canvas){
if(!canvas)return()=>{};
   const host=canvas.parentElement;if(!host)return()=>{};host.style.display='block';const gl=canvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false});
   if(!gl)return()=>{host.style.display='none';};
  const vertex='attribute vec2 a; void main(){gl_Position=vec4(a,0.0,1.0);}',fragment=`precision highp float;uniform vec2 uRes;uniform float uTime;uniform float uCols;uniform vec2 uMouse;uniform float uLamp;uniform vec3 uGlow;uniform vec3 uDeep;uniform vec3 uGround;float light(vec2 p){float v=0.0;for(int i=0;i<3;i++){float f=float(i);float y=.5+.3*sin(p.x*(.9+f*.32)+uTime*(.22+f*.06)+f*2.0)+.1*sin(p.x*2.4-uTime*.25+f);float dy=abs((p.y-y)/.022);v+=exp(-(dy*dy))*(1.0-f*.18);}vec2 m=uMouse/uRes.y;v+=exp(-dot(p-m,p-m)/.014)*1.1*uLamp;return v;}void main(){vec2 p=gl_FragCoord.xy/uRes.y;float aspect=uRes.x/uRes.y,size=aspect/uCols;vec2 id=floor(p/size),q=(fract(p/size)-.5)*2.0,aq=abs(q);float sx=pow(aq.x,8.0),sy=pow(aq.y,8.0),sq=pow(sx+sy,.125),d=sq-.91;if(d>0.0){gl_FragColor=vec4(uGround,.16);return;}float edge=clamp(1.0+d/.48,0.0,1.0);vec2 n=normalize(sign(q+vec2(.0001))*pow(aq+vec2(.0001),vec2(7.0)));float bend=pow(edge,2.0);vec2 center=(id+.5)*size,look=center+q*size*.48-n*bend*size*.72;float L=light(look),face=light(center+q*size*.3)*.25,rim=L*pow(edge,1.35)*2.3;vec3 col=uGround+uDeep*(face+.08)+uGlow*(rim+face*.45)+vec3(1.0)*pow(max(rim-1.0,0.0),2.0)*.24;col*=.9+.1*(.5+.5*q.y);gl_FragColor=vec4(col,.78);}`;
  const compile=(type,source)=>{const sh=gl.createShader(type);if(!sh)return null;gl.shaderSource(sh,source);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){gl.deleteShader(sh);return null;}return sh;};
  const vs=compile(gl.VERTEX_SHADER,vertex),fs=compile(gl.FRAGMENT_SHADER,fragment);if(!vs||!fs)return()=>{};
  const program=gl.createProgram();if(!program)return()=>{};gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return()=>{};gl.useProgram(program);
  const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const attr=gl.getAttribLocation(program,'a');gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);const U=name=>gl.getUniformLocation(program,name),u={res:U('uRes'),time:U('uTime'),cols:U('uCols'),mouse:U('uMouse'),lamp:U('uLamp'),glow:U('uGlow'),deep:U('uDeep'),ground:U('uGround')};
  const rgb=hex=>{const n=parseInt(hex.slice(1),16);return[((n>>16)&255)/255,((n>>8)&255)/255,(n&255)/255];};let cGlow=[1,.824,.122],cDeep=[.553,.251,.106],cGround=[.031,.035,.035];let tGlow=cGlow.slice(),tDeep=cDeep.slice(),tGround=cGround.slice();const lerpC=(a,b,t)=>a+(b-a)*t;window.__TilePalette=p=>{if(!p)return;tGlow=p.glow.slice();tDeep=p.deep.slice();tGround=p.ground.slice();};gl.uniform3f(u.glow,...cGlow);gl.uniform3f(u.deep,...cDeep);gl.uniform3f(u.ground,...cGround);
  let raf=0,alive=true,visible=true,last=0,time=3,scale=1;const pointer={x:0,y:0,tx:0,ty:0,lamp:0,targetLamp:0},reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,coarse=!matchMedia('(hover: hover) and (pointer: fine)').matches;
  const resize=()=>{scale=Math.min(devicePixelRatio||1,coarse?.6:.85);canvas.width=Math.max(1,Math.round(host.clientWidth*scale));canvas.height=Math.max(1,Math.round(host.clientHeight*scale));gl.viewport(0,0,canvas.width,canvas.height);gl.uniform2f(u.res,canvas.width,canvas.height);gl.uniform1f(u.cols,host.clientWidth<640?5:8);};
  const draw=()=>{for(let k=0;k<3;k++){cGlow[k]+=(tGlow[k]-cGlow[k])*.06;cDeep[k]+=(tDeep[k]-cDeep[k])*.06;cGround[k]+=(tGround[k]-cGround[k])*.06;}gl.uniform3f(u.glow,...cGlow);gl.uniform3f(u.deep,...cDeep);gl.uniform3f(u.ground,...cGround);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1f(u.time,time);gl.uniform2f(u.mouse,pointer.x,pointer.y);gl.uniform1f(u.lamp,pointer.lamp);gl.drawArrays(gl.TRIANGLES,0,3);};
  const tick=now=>{raf=0;if(!alive||!visible||document.hidden)return;const dt=last?Math.min(.1,(now-last)/1000):.016;if(coarse&&now-last<40){raf=requestAnimationFrame(tick);return;}last=now;time+=dt*.32;pointer.x+=(pointer.tx-pointer.x)*.12;pointer.y+=(pointer.ty-pointer.y)*.12;pointer.lamp+=(pointer.targetLamp-pointer.lamp)*.07;draw();raf=requestAnimationFrame(tick);};
  const start=()=>{if(reduced){draw();return;}if(!raf&&alive)raf=requestAnimationFrame(tick);},move=e=>{const r=host.getBoundingClientRect();pointer.tx=(e.clientX-r.left)*scale;pointer.ty=(r.bottom-e.clientY)*scale;if(!pointer.lamp){pointer.x=pointer.tx;pointer.y=pointer.ty;}pointer.targetLamp=1;},leave=()=>pointer.targetLamp=0;
  const ro=new ResizeObserver(()=>{resize();draw();});ro.observe(host);const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)start();});io.observe(host);const visibility=()=>{if(!document.hidden)start();},pointerOut=e=>{if(!e.relatedTarget)leave();};document.addEventListener('visibilitychange',visibility);window.addEventListener('pointermove',move,{passive:true});window.addEventListener('pointerout',pointerOut,{passive:true});resize();draw();start();
  return()=>{alive=false;cancelAnimationFrame(raf);ro.disconnect();io.disconnect();document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pointermove',move);window.removeEventListener('pointerout',pointerOut);host.style.display='none';};
}
const WARP_CAROUSEL_CARDS = [
  {
    title: "Motion budget\nper page",
    value: "25",
    unit: "%",
    footer: "Tuned per screen",
    detail: "slider",
    labels: ["Calm", "Lively"],
    numeral: ["#3ad2ff", "#8cf6ff"],
    accent: "#7fe8ff",
    glow: "#12b0e8",
    mesh: ["#022852", "#031e3f", "#031934", "#021831", "#021b36", "#022246", "#022345", "#020e1e", "#01040f", "#000416", "#020b31", "#021c57", "#01172f", "#01010c", "#03001d", "#0a0f4c", "#112383", "#0b36af", "#021142", "#050b47", "#0c2e8f", "#165bd4", "#1675fd", "#167bff", "#03288e", "#0438af", "#0d66e7", "#107eec", "#30afff", "#71dcff", "#0356e8", "#0259ec", "#0945b0", "#001a49", "#3f7c9d", "#d4ffff", "#0365ff", "#0256ea", "#052a87", "#00001f", "#1f4c7b", "#9ee7ff"],
  },
  {
    title: "Loop length\nseconds",
    value: "20",
    unit: "s",
    footer: "Seamless on every loop",
    detail: "cross",
    labels: ["Preview", "in", "out"],
    numeral: ["#e2a6ff", "#fff6ff"],
    accent: "#d9a8ff",
    glow: "#62bce8",
    mesh: ["#4c2d5f", "#3b2245", "#3e285b", "#33204f", "#381844", "#572571", "#644096", "#4f3688", "#8358f6", "#8d54f3", "#5e20ac", "#6e24b7", "#482e6d", "#261b48", "#825bf6", "#d48cff", "#d07bff", "#b359ff", "#2d1837", "#140a1b", "#2c1d66", "#3a2383", "#693bca", "#8b42ef", "#411c5b", "#300753", "#3b006e", "#500f79", "#7e31c1", "#9541f3", "#44245a", "#3f0c69", "#6f15b9", "#d17cff", "#e2a3ff", "#a668ff", "#4b2f60", "#4d2172", "#6819aa", "#9b48dc", "#965dc9", "#7745c4"],
  },
  {
    title: "Frame rate\nsteady",
    value: "95",
    unit: "fps",
    footer: "Smooth on every screen",
    detail: "ring",
    numeral: ["#f4eeb6", "#c4c688"],
    accent: "#f6efc0",
    glow: "#dacbe9",
    mesh: ["#ff623e", "#f57337", "#e49435", "#fba03f", "#ef6b36", "#f14c36", "#f29a3e", "#a0a92e", "#a2ba36", "#fffe65", "#ffd852", "#f2863b", "#a5b12e", "#46821d", "#6a6127", "#b88b44", "#b6bd41", "#c4b838", "#7e9f27", "#3b5a19", "#412c10", "#0d1700", "#255b0c", "#98ad28", "#a5b232", "#3e7c1e", "#002800", "#00300f", "#5b9745", "#c1b833", "#f3983b", "#b3b431", "#6fa31f", "#9bc976", "#edd896", "#fd8c3d", "#ff5f3b", "#ff7d47", "#ffa880", "#ffc1d8", "#ff8d99", "#ff5438"],
  },
  {
    title: "Components\nin the kit",
    value: "72",
    footer: "Made by hand",
    detail: "wave",
    numeral: ["#fffdf8", "#e8603f"],
    accent: "#ff6a3d",
    glow: "#6cc0ea",
    mesh: ["#48001c", "#400119", "#41011d", "#4b021e", "#47021a", "#480019", "#7e0036", "#8c0033", "#4b0120", "#10000c", "#1f010b", "#390116", "#e84396", "#ff568c", "#dc433c", "#0e0705", "#090004", "#2f0213", "#ff9fd9", "#ff6f90", "#a53625", "#190d05", "#050002", "#2f0110", "#ff67b5", "#b11348", "#000000", "#11000c", "#3e021b", "#8a0c31", "#e31771", "#5d0027", "#3a0021", "#620030", "#640627", "#dc184a", "#c10b5f", "#920245", "#ab054f", "#910041", "#650226", "#c01240"],
  },
];

const CW = 256;
const CH = 320;
const CR = 10;
const FOCAL = 734.103;

function heroMesh(stops) {
  const out = [];
  for (let j = 0; j < 7; j++) {
    for (let i = 0; i < 6; i++) {
      const t = (j * 6 + i) / 41;
      const seg = t * (stops.length - 1);
      const k = Math.min(stops.length - 2, Math.floor(seg));
      const f = seg - k;
      const a = stops[k], b = stops[k + 1];
      const ar = parseInt(a.slice(1, 3), 16), ag = parseInt(a.slice(3, 5), 16), ab = parseInt(a.slice(5, 7), 16);
      const br = parseInt(b.slice(1, 3), 16), bg2 = parseInt(b.slice(3, 5), 16), bb = parseInt(b.slice(5, 7), 16);
      const r = Math.round(ar + (br - ar) * f), g = Math.round(ag + (bg2 - ag) * f), bl = Math.round(ab + (bb - ab) * f);
      out.push('#' + r.toString(16).padStart(2, '0') + g.toString(16).padStart(2, '0') + bl.toString(16).padStart(2, '0'));
    }
  }
  return out;
}
const HERO_PALETTES = [
  { mesh: heroMesh(['#021831','#0e1b4d','#2563eb','#7dd3fc']), glow: '#3b82f6', accent: '#7dd3fc' },
  { mesh: heroMesh(['#2d1837','#4c1d95','#a855f7','#e9d5ff']), glow: '#8b5cf6', accent: '#e9d5ff' },
  { mesh: heroMesh(['#48001c','#9d174d','#ec4899','#fbcfe8']), glow: '#ec4899', accent: '#fbcfe8' },
  { mesh: heroMesh(['#140a1b','#78350f','#f59e0b','#fde68a']), glow: '#f59e0b', accent: '#fde68a' },
  { mesh: heroMesh(['#002800','#064e3b','#10b981','#a7f3d0']), glow: '#10b981', accent: '#a7f3d0' },
  { mesh: heroMesh(['#041312','#134e4a','#14b8a6','#99f6e4']), glow: '#14b8a6', accent: '#99f6e4' },
  { mesh: heroMesh(['#0a0f4c','#1e1b4b','#4f46e5','#bfdbfe']), glow: '#6366f1', accent: '#bfdbfe' },
  { mesh: heroMesh(['#09090b','#3b0764','#c026d3','#f5d0fe']), glow: '#d946ef', accent: '#f5d0fe' },
];
function heroCategoryCards() {
  const out = [];
  const seen = new Set();
  const REPICK = { mix: -1, marvel: 1, programmers: 1, football: 1 };
  for (const c of D.cats) {
    if (c.free) continue;
    let pid = c.packs.find(id => PK[id] && !PK[id].free);
    if (c.id === 'mix') { const alt = PK['mx2-campus-mix']; if (alt) pid = 'mx2-campus-mix'; }
    if (c.id === 'marvel') {
      const tAlt = PK['m4-spidey-pop'];
      if (tAlt) pid = 'm4-spidey-pop';
    }
    if (!pid) continue;
    const pk = PK[pid];
    const rk = REPICK[c.id];
    const idx = rk === undefined ? 0 : (rk < 0 ? pk.items.length - 1 : rk);
    const it = pk.items[Math.min(idx, pk.items.length - 1)];
    if (!it) continue;
    let cnt = 0;
    for (const id of c.packs) { const p2 = PK[id]; if (p2 && !p2.free) cnt += p2.items.length; }
    const desc = { kind: 'cat', title: String(c.name).split(' ')[0], name: c.name, count: cnt, price: PRICE, slug: c.id, href: '#' + c.id };
    if (it[5]) { desc.image = it[5]; desc.full = true; }
    else { desc.image = 'atlas/hero/' + pk.id + '-' + it[1] + '-' + it[2] + '.' + IX; desc.full = true;   // small cut-out (scripts/hero-thumbs.mjs)
      desc.fb = { image: 'atlas/' + pk.id + '.' + IX, full: false, ix: it[1], iy: it[2], iw: it[3], ih: it[4], aw: pk.aw, ah: pk.ah }; }   // whole sheet if the cut-out is missing
    const pal = HERO_PALETTES[out.length % HERO_PALETTES.length];
    desc.mesh = pal.mesh; desc.glow = pal.glow; desc.accent = pal.accent;
    out.push(desc);
  }
  if (!out.length) return WARP_CAROUSEL_CARDS.slice(0, 4).map((c, i) => ({ ...c, kind: 'stat' }));
  while (out.length < 4) out.push({ ...out[out.length % out.length] });
  return out;
}

const GEOM = {
  qA: 0.46401,
  XLA: 165.774,
  zA: 35.354,
  psiA: 1.44638,
  a1: 1.31454,
  a2: 1.10948,
  qB: 0.74999,
  XB: 204.525,
  ZB: 355.405,
  bB: 0.69311,
  bE: 0.04614,
  vC: 203.134,
  aC: 229.260,
  kB: 0.01087,
  bP: 0.99129,
  qPR: 1.01828,
  bPL: 1.00920,
  qPL: 1.07139,
};

function poseAt(q0) {
  let q = q0;
  if (Math.abs(q) < 1) q -= GEOM.kB * Math.sin(Math.PI * q) ** 2;
  const s = q < 0 ? -1 : 1;
  const a = Math.abs(q);
  const half = CW / 2;
  if (a <= GEOM.qA) {
    const t = a / GEOM.qA;
    const xl = -half + (GEOM.XLA + half) * Math.pow(t, GEOM.a1);
    const zl = GEOM.zA * t ** 4;
    const psi = GEOM.psiA * Math.pow(t, GEOM.a2);
    return [s * (xl + half * Math.cos(psi)), zl + half * Math.sin(psi), s * psi];
  }
  const dXL = ((GEOM.XLA + half) * GEOM.a1) / GEOM.qA;
  const dZL = (GEOM.zA * 4) / GEOM.qA;
  const dps = (GEOM.psiA * GEOM.a2) / GEOM.qA;
  let Hx;
  let Hz;
  if (a <= GEOM.qB) {
    const L = GEOM.qB - GEOM.qA;
    const t = (a - GEOM.qA) / L;
    const hx = GEOM.XLA + CW * Math.cos(GEOM.psiA);
    const hz = GEOM.zA + CW * Math.sin(GEOM.psiA);
    const dhx = dXL - CW * Math.sin(GEOM.psiA) * dps;
    const dhz = dZL + CW * Math.cos(GEOM.psiA) * dps;
    const h00 = 2 * t ** 3 - 3 * t ** 2 + 1;
    const h10 = t ** 3 - 2 * t ** 2 + t;
    const h01 = -2 * t ** 3 + 3 * t ** 2;
    const h11 = t ** 3 - t ** 2;
    Hx = h00 * hx + h10 * L * dhx * GEOM.bB + h01 * GEOM.XB + h11 * L * GEOM.vC * GEOM.bE;
    Hz = h00 * hz + h10 * L * dhz * GEOM.bB + h01 * GEOM.ZB;
  } else {
    const d = a - GEOM.qB;
    Hx = GEOM.XB + GEOM.vC * d + GEOM.aC * d * d;
    Hz = GEOM.ZB;
  }
  const qP = s < 0 ? GEOM.qPL : GEOM.qPR;
  const bP = s < 0 ? GEOM.bPL : GEOM.bP;
  const LP = qP - GEOM.qA;
  const tp = Math.min(1, (a - GEOM.qA) / LP);
  const psi = (2 * tp ** 3 - 3 * tp ** 2 + 1) * GEOM.psiA + (tp ** 3 - 2 * tp ** 2 + tp) * LP * dps * bP + (-2 * tp ** 3 + 3 * tp ** 2) * Math.PI;
  return [s * (Hx - half * Math.cos(psi)), Hz - half * Math.sin(psi), s * psi];
}

const TK = [0, 3, 6, 8, 10, 11, 12, 13, 14, 16, 18, 21, 25, 30, 36, 45, 55, 70, 88, 110];
const TB = [0, 0.02175, 0.12069, 0.22549, 0.35493, 0.43254, 0.51436, 0.5952, 0.6751, 0.83199, 0.9709, 1.12669, 1.27958, 1.40975, 1.53561, 1.68385, 1.79183, 1.89191, 1.95233, 2];
const DRIFT = 0.06511;
const REST_PHASE = 81.828;
const STEP_FRAMES = 110;

const SLOPES = (() => {
  const n = TK.length;
  const h = TK.slice(1).map((x, i) => x - TK[i]);
  const dl = h.map((hi, i) => (TB[i + 1] - TB[i]) / hi);
  const d = new Array(n).fill(0);
  for (let k = 1; k < n - 1; k++) {
    if (dl[k - 1] * dl[k] <= 0) d[k] = 0;
    else {
      const w1 = 2 * h[k] + h[k - 1];
      const w2 = h[k] + 2 * h[k - 1];
      d[k] = (w1 + w2) / (w1 / dl[k - 1] + w2 / dl[k]);
    }
  }
  const v = (dl[0] + dl[n - 2]) / 2;
  d[0] = v;
  d[n - 1] = v;
  return d;
})();

function spin(frames) {
  if (frames <= 0) return 0;
  if (frames >= STEP_FRAMES) return 1;
  let i = 0;
  while (i < TK.length - 2 && frames > TK[i + 1]) i++;
  const h = TK[i + 1] - TK[i];
  const t = (frames - TK[i]) / h;
  const h00 = 2 * t ** 3 - 3 * t ** 2 + 1;
  const h10 = t ** 3 - 2 * t ** 2 + t;
  const h01 = -2 * t ** 3 + 3 * t ** 2;
  const h11 = t ** 3 - t ** 2;
  return (h00 * TB[i] + h10 * h * SLOPES[i] + h01 * TB[i + 1] + h11 * h * SLOPES[i + 1]) / 2;
}

function spinN(frames, n) {
  if (n <= STEP_FRAMES + 0.5) return spin((frames * STEP_FRAMES) / Math.max(1, n));
  const knee = 80;
  if (frames <= knee) return spin(frames);
  return spin(knee + ((frames - knee) * (STEP_FRAMES - knee)) / (n - knee));
}

const LEAD = (STEP_FRAMES - REST_PHASE) / 30;

function autoplayProgress(t, start, step, interval) {
  if (t < LEAD) return start - step + DRIFT + step * spin(REST_PHASE + t * 30);
  const k = Math.floor((t - LEAD) / interval);
  const tau = (t - LEAD - k * interval) * 30;
  return start + k * step + DRIFT + step * spinN(tau, interval * 30);
}

function parseColor(c, fallback = [0, 0, 0]) {
  const s = (c || "").trim();
  let m = /^#([0-9a-f]{3,8})$/i.exec(s);
  if (m) {
    let h = m[1];
    if (h.length <= 4) h = h.split("").map((x) => x + x).join("");
    const n = parseInt(h.slice(0, 6), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  m = /^rgba?\(([^)]+)\)$/i.exec(s);
  if (m) {
    const p = m[1].split(/[ ,/]+/).filter(Boolean).map((x) => parseFloat(x));
    return [p[0] || 0, p[1] || 0, p[2] || 0];
  }
  if (typeof document !== "undefined" && s) {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 1;
    const cx = cv.getContext("2d");
    if (cx) {
      cx.fillStyle = s;
      cx.fillRect(0, 0, 1, 1);
      const d = cx.getImageData(0, 0, 1, 1).data;
      return [d[0], d[1], d[2]];
    }
  }
  return fallback;
}

function rgba(c, a) {
  return `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;
}

function bspline(t, out) {
  const it = 1 - t;
  out[0] = (it * it * it) / 6;
  out[1] = (3 * t * t * t - 6 * t * t + 4) / 6;
  out[2] = (-3 * t * t * t + 3 * t * t + 3 * t + 1) / 6;
  out[3] = (t * t * t) / 6;
}

function meshGrid(mesh) {
  const fallback = ["#1d1d3a", "#3b2f8f", "#2a6fd6", "#0d0d24"];
  const src = mesh && mesh.length ? mesh : fallback;
  const cols = src.map((c) => parseColor(c));
  const out = [];
  for (let j = 0; j < 7; j++)
    for (let i = 0; i < 6; i++) {
      if (cols.length === 42) out.push(cols[j * 6 + i]);
      else {
        const k = Math.min(cols.length - 1, Math.round(((j * 6 + i) / 41) * (cols.length - 1)));
        out.push(cols[k]);
      }
    }
  return out;
}

function paintMesh(ctx, w, h, mesh) {
  const grid = meshGrid(mesh);
  const img = ctx.createImageData(w, h);
  const d = img.data;
  const wx = new Float32Array(w * 4);
  const ix = new Int32Array(w * 4);
  const tmp = [0, 0, 0, 0];
  for (let x = 0; x < w; x++) {
    const u = ((x + 0.5) / w) * 5;
    const i = Math.floor(u);
    bspline(u - i, tmp);
    for (let k = 0; k < 4; k++) {
      wx[x * 4 + k] = tmp[k];
      ix[x * 4 + k] = Math.min(5, Math.max(0, i - 1 + k));
    }
  }
  const row = new Float32Array(6 * 3);
  let seed = 1234567;
  for (let y = 0; y < h; y++) {
    const v = ((y + 0.5) / h) * 6;
    const j = Math.floor(v);
    bspline(v - j, tmp);
    row.fill(0);
    for (let k = 0; k < 4; k++) {
      const jj = Math.min(6, Math.max(0, j - 1 + k));
      const wy = tmp[k];
      for (let i = 0; i < 6; i++) {
        const c = grid[jj * 6 + i];
        row[i * 3] += c[0] * wy;
        row[i * 3 + 1] += c[1] * wy;
        row[i * 3 + 2] += c[2] * wy;
      }
    }
    for (let x = 0; x < w; x++) {
      let r = 0;
      let g = 0;
      let b = 0;
      for (let k = 0; k < 4; k++) {
        const wgt = wx[x * 4 + k];
        const i3 = ix[x * 4 + k] * 3;
        r += row[i3] * wgt;
        g += row[i3 + 1] * wgt;
        b += row[i3 + 2] * wgt;
      }
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      const n = (seed / 0x7fffffff - 0.5) * 1.6;
      const o = (y * w + x) * 4;
      d[o] = r + n;
      d[o + 1] = g + n;
      d[o + 2] = b + n;
      d[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
}

function fontStr(weight, px, family) {
  return `${weight} ${px}px ${family}`;
}

function sizeForCap(ctx, weight, family, cap, sample = "0") {
  ctx.font = fontStr(weight, 100, family);
  const m = ctx.measureText(sample);
  const asc = m.actualBoundingBoxAscent || 71;
  return (cap / asc) * 100;
}

function paintCard(cv, card, family) {
  const w = cv.width;
  const h = cv.height;
  const ctx = cv.getContext("2d");
  if (!ctx) return;
  if (card.kind === 'cat') {
    paintMesh(ctx, w, h, card.mesh);
    const sheen = ctx.createLinearGradient(0, 0, w, h);
    sheen.addColorStop(0, 'rgba(255,255,255,.16)');
    sheen.addColorStop(.45, 'rgba(255,255,255,.03)');
    sheen.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheen; ctx.fillRect(0, 0, w, h);
    ctx.font = '700 ' + (w * .045) + 'px ' + family; ctx.textBaseline = 'top';
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = w * .02; ctx.shadowOffsetY = 1;
    ctx.fillStyle = 'rgba(255,255,255,.92)';
    ctx.fillText((card.name || '').toUpperCase(), w * .06, h * .06);
    const cw = ctx.measureText(String(card.count)).width + w * .05;
    ctx.fillStyle = 'rgba(0,0,0,.6)';
    ctx.beginPath(); ctx.roundRect(w * .06, h * .13, cw, w * .055, w * .014); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillText(String(card.count), w * .06 + w * .025, h * .13 + w * .006);
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,.28)';
    ctx.beginPath();
    ctx.arc(w / 2, h * .46, Math.max(w * .24, h * .30), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    const im = (window.IMGCACHE || {})[card.image];
    if (im && im.complete) {
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,.65)'; ctx.shadowBlur = w * .05; ctx.shadowOffsetY = h * .028;
      if (card.full) { const s = Math.min(w * .78 / im.width, h * .52 / im.height); ctx.drawImage(im, (w - im.width * s) / 2, h * .20, im.width * s, im.height * s); }
      else { const s = Math.min(w * .78 / card.iw, h * .52 / card.ih); ctx.drawImage(im, card.ix, card.iy, card.iw, card.ih, (w - card.iw * s) / 2, h * .20, card.iw * s, card.ih * s); }
      ctx.restore();
    } else {
      const initials = (card.name || 'SK').split(' ').map(x => x[0]).join('').slice(0, 3).toUpperCase();
      ctx.save();
      ctx.fillStyle = 'rgba(255,255,255,.08)';
      ctx.beginPath(); ctx.arc(w / 2, h * .5, w * .22, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = card.accent || '#facc15';
      ctx.lineWidth = Math.max(2, w * .012);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.92)';
      ctx.font = '800 ' + (w * .12) + 'px ' + family;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(initials, w / 2, h * .5);
      ctx.restore();
    }
    ctx.fillStyle = '#fff'; ctx.font = '600 ' + (w * .055) + 'px ' + family; ctx.textBaseline = 'alphabetic'; ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = w * .02; ctx.shadowOffsetY = 1;
    let tt = (card.title || '').replace(/\n/g, ' ');
    if (tt.length > 24) tt = tt.slice(0, 23) + '…';
    ctx.fillText(tt, w * .07, h * .84);
    ctx.fillStyle = card.accent || '#facc15'; ctx.font = '700 ' + (w * .045) + 'px ' + family;
    ctx.fillText('GH₵3', w * .07, h * .71);
    ctx.restore();
    return;
  }
if (card.image) { const im=(window.IMGCACHE||{})[card.image]; const gr=ctx.createLinearGradient(0,0,0,h); gr.addColorStop(0,'#2e2e38'); gr.addColorStop(1,'#141419'); ctx.fillStyle=gr; ctx.fillRect(0,0,w,h); if(im&&im.complete){ ctx.drawImage(im,0,0,w,h); const gg=ctx.createLinearGradient(0,h*.6,0,h); gg.addColorStop(0,'rgba(8,8,10,0)'); gg.addColorStop(1,'rgba(8,8,10,.82)'); ctx.fillStyle=gg; ctx.fillRect(0,0,w,h); ctx.fillStyle='#fff'; ctx.font='500 '+(w*.05)+'px '+family; ctx.textBaseline='alphabetic'; let tt=(card.title||'').replace(/\n/g,' '); if(tt.length>28)tt=tt.slice(0,27)+'…'; ctx.fillText(tt,w*.05,h*.86); return; } }
  
const k = w / CW;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, w, h);
  paintMesh(ctx, w, h, card.mesh);
  ctx.setTransform(k, 0, 0, k, 0, 0);
  ctx.textBaseline = "alphabetic";
  const white = [255, 255, 255];
  const accent = parseColor(card.accent || "#ffffff");
  const small = sizeForCap(ctx, 300, family, 7.9, "H");
  ctx.font = fontStr(300, small, family);
  ctx.fillStyle = rgba(white, 0.9);
  const lines = (card.title || "").split("\n");
  lines.slice(0, 2).forEach((ln, i) => ctx.fillText(ln, 17, 37 + i * 14));
  if (card.footer) {
    ctx.fillStyle = rgba(white, 0.88);
    ctx.fillText(card.footer, 17, 295);
  }
  const big = sizeForCap(ctx, 300, family, 50);
  const unitPx = big * 0.31;
  ctx.font = fontStr(300, big, family);
  const value = card.value || "";
  const vw = ctx.measureText(value).width;
  ctx.font = fontStr(300, unitPx, family);
  const uw = card.unit ? ctx.measureText(card.unit).width + 4 : 0;
  const detail = card.detail || "none";
  const centre = detail === "wave" ? 112 : detail === "cross" ? 106 : 127;
  const x0 = centre - (vw + uw) / 2 + (detail === "cross" ? uw / 2 : 0);
  const n0 = parseColor((card.numeral && card.numeral[0]) || "#ffffff");
  const n1 = parseColor((card.numeral && card.numeral[1]) || "#ffffff");
  const grad = ctx.createLinearGradient(x0, 0, x0 + vw, 0);
  grad.addColorStop(0, rgba(n0, 1));
  grad.addColorStop(1, rgba(n1, 1));
  if (detail === "ring") {
    const cx0 = 126;
    const cy0 = 156;
    for (let i = 0; i < 132; i++) {
      const a = (i / 132) * Math.PI * 2 - Math.PI / 2;
      const seedLen = 0.5 + 0.5 * Math.sin(i * 12.9898) * Math.sin(i * 4.1414 + 1.3);
      const top = 0.5 + 0.5 * Math.cos(a + Math.PI / 2);
      const len = 4 + 4.5 * Math.abs(seedLen) + 2 * top;
      const fade = 0.22 + 0.5 * top * top;
      ctx.strokeStyle = rgba(accent, fade);
      ctx.lineWidth = 1.0 + 0.7 * top;
      const r1 = 68;
      ctx.beginPath();
      ctx.moveTo(cx0 + Math.cos(a) * r1, cy0 + Math.sin(a) * r1);
      ctx.lineTo(cx0 + Math.cos(a) * (r1 + len), cy0 + Math.sin(a) * (r1 + len));
      ctx.stroke();
    }
  } else if (detail === "slider") {
    const pct = Math.max(0, Math.min(100, parseFloat(value) || 0)) / 100;
    const xa = 24;
    const xb = 232;
    const y = 197.5;
    const kx = xa + 4 + (xb - xa - 8) * pct * 0.86;
    const lg = ctx.createLinearGradient(xa, 0, xb, 0);
    lg.addColorStop(0, rgba(accent, 0.15));
    lg.addColorStop(Math.max(0.01, (kx - xa) / (xb - xa)), rgba(accent, 0.85));
    lg.addColorStop(1, rgba(accent, 0.35));
    ctx.fillStyle = lg;
    ctx.fillRect(xa, y - 0.6, xb - xa, 1.2);
    ctx.save();
    ctx.shadowColor = rgba(accent, 0.95);
    ctx.shadowBlur = 9 * k;
    ctx.fillStyle = rgba(white, 1);
    ctx.beginPath();
    ctx.arc(kx, y, 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    const lab = card.labels || [];
    const lpx = sizeForCap(ctx, 400, family, 5.2, "H");
    ctx.font = fontStr(400, lpx, family);
    ctx.fillStyle = rgba(white, 0.6);
    if (lab[0]) ctx.fillText(lab[0], 14, 208);
    if (lab[1]) {
      ctx.textAlign = "right";
      ctx.fillText(lab[1], 230, 208);
      ctx.textAlign = "left";
    }
  } else if (detail === "wave") {
    ctx.fillStyle = "rgba(20, 0, 8, 0.32)";
    ctx.beginPath();
    ctx.arc(27, 157, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = rgba(white, 0.75);
    ctx.lineWidth = 0.9;
    const plus = (px, py, r) => {
      ctx.beginPath();
      ctx.moveTo(px - r, py);
      ctx.lineTo(px + r, py);
      ctx.moveTo(px, py - r);
      ctx.lineTo(px, py + r);
      ctx.stroke();
    };
    plus(27, 157, 3);
    plus(199, 157, 3);
    for (let i = 0; i < 56; i++) {
      const x = 43 + i * 3;
      const r1 = Math.abs(Math.sin(i * 1.7 + 0.4) * Math.cos(i * 0.53));
      const hh = 1.5 + 6.5 * r1;
      const mark = i === 23;
      ctx.fillStyle = mark ? rgba(accent, 0.95) : rgba(white, 0.3);
      ctx.fillRect(x, 204 - (mark ? 8 : hh), mark ? 1.4 : 0.9, mark ? 16 : hh * 2);
    }
  } else if (detail === "cross") {
    ctx.fillStyle = rgba(white, 0.28);
    ctx.fillRect(105.5, 66, 0.8, 182);
    ctx.fillRect(12, 156.5, 186, 0.8);
    const lab = card.labels || [];
    ctx.font = fontStr(300, big * 0.72, family);
    ctx.fillStyle = rgba(white, 0.07);
    ctx.textAlign = "center";
    ctx.fillText(String(Math.max(0, (parseFloat(value) || 0) - 8)), 106, 122);
    ctx.textAlign = "left";
    const badge = (x, y, t) => {
      ctx.fillStyle = "rgba(10, 0, 30, 0.35)";
      ctx.beginPath();
      ctx.arc(x, y, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = rgba(white, 0.7);
      ctx.font = fontStr(500, 4.2, family);
      ctx.textAlign = "center";
      ctx.fillText(t, x, y + 1.5);
      ctx.textAlign = "left";
    };
    if (lab[1]) badge(28, 137, lab[1]);
    if (lab[2]) badge(181, 170, lab[2]);
    if (lab[0]) {
      ctx.font = fontStr(400, 5.2, family);
      const tw = ctx.measureText(lab[0]).width;
      const px = 208 - tw - 10;
      ctx.fillStyle = rgba(white, 0.1);
      ctx.beginPath();
      ctx.roundRect(px, 25, tw + 10, 11, 3);
      ctx.fill();
      ctx.fillStyle = rgba(white, 0.55);
      ctx.fillText(lab[0], px + 5, 32.5);
    }
  }
  ctx.save();
  ctx.shadowColor = rgba(n1, 0.35);
  ctx.shadowBlur = 10 * k;
  ctx.font = fontStr(300, big, family);
  ctx.fillStyle = grad;
  ctx.fillText(value, x0, 186);
  if (card.unit) {
    ctx.font = fontStr(300, unitPx, family);
    ctx.fillStyle = rgba(n1, 1);
    ctx.fillText(card.unit, x0 + vw + 4, 186 - 50 + unitPx * 0.72);
  }
  ctx.restore();
}

function glowShape(pose) {
  const [px, pz, ps] = pose;
  const c = Math.cos(ps);
  const sn = Math.sin(ps);
  if (c <= 0.02) return [0, 1, 0];
  const A = px;
  const B = FOCAL + pz;
  const tNear = B - 0.5 * CW * Math.abs(sn);
  let m = 0;
  let mx = 0;
  let mxx = 0;
  for (let u = -360; u <= 360; u += 3) {
    const h = Math.exp(-((Math.abs(u - 9) / 138) ** 4));
    if (h < 0.003) continue;
    const k = u / 1.8 / FOCAL;
    const den = sn * k - c;
    if (Math.abs(den) < 1e-4) continue;
    const s = (A - B * k) / den;
    const t = B + s * sn;
    if (t < 4) continue;
    if ((u / 1.8 / FOCAL) * t * sn - t * c >= 0) continue;
    const dsdk = (B * c - A * sn) / (den * den);
    const soft = Math.min(Math.abs(dsdk / FOCAL) * 2.2, 40) + 0.5;
    const cov = Math.max(0, Math.min(1, (CW * 0.5 - Math.abs(s)) / soft + 0.5));
    if (cov <= 0) continue;
    const near = Math.min(1, FOCAL / t);
    const rel = Math.exp(-((Math.max(t - tNear, 0) / 36) ** 1.5));
    const w = cov * near * near * rel * c * h;
    m += w;
    mx += w * u;
    mxx += w * u * u;
  }
  if (m < 0.5) return [0, 1, 0];
  const mu = mx / m;
  const sd = Math.sqrt(Math.max(1, mxx / m - mu * mu));
  const r = Math.max(6, sd / 0.581);
  return [mu, r, (m * 3) / (1.813 * r)];
}

const VERT = `#version 300 es
in vec2 aPos;
void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FRAG = `#version 300 es
precision highp float;
precision highp sampler2DArray;
uniform sampler2DArray uTex;
uniform vec2 uRes;
uniform float uUnit;
uniform vec4 uPose[8];
uniform vec3 uGlowCol[8];
uniform vec3 uGlowShape[8];
uniform float uWarp;
uniform float uMix;
uniform float uTilt;
out vec4 outColor;
const float F = 734.10;
const float CW = 256.0;
const float CH = 320.0;
const float CR = 12.0;

float lensH(float a){
  if (a <= 232.0) return a;
  float k[9] = float[9](232.0, 238.0, 245.0, 253.0, 262.0, 275.0, 295.0, 325.0, 360.0);
  float d[9] = float[9](1.1759, 1.0671, 1.0156, 1.0965, 0.6487, 0.2700, -0.1991, -0.4782, -0.0318);
  float s = 232.0;
  for (int i = 0; i < 8; i++){
    if (a <= k[i]) break;
    float x = min(a, k[i+1]);
    float t = (x - k[i]) / (k[i+1] - k[i]);
    s += (x - k[i]) * mix(1.0, mix(d[i], d[i+1], t * 0.5), uWarp);
  }
  if (a > 360.0) s += (a - 360.0) * mix(1.0, d[8], uWarp);
  return s;
}

float lensS(float a){
  float t = clamp((a - 262.0) / 93.0, 0.0, 2.0);
  return 1.0 + uWarp * (0.42 * pow(t, 1.5) + 0.045 * smoothstep(320.0, 360.0, a));
}

float sdRound(vec2 p, vec2 b, float r){
  vec2 q = abs(p) - b + r;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}

vec4 shadeCard(vec4 pose, vec2 ps, float fx, float fy, out float depth){
  depth = 1e9;
  if (pose.w < 0.0) return vec4(0.0);
  float k = ps.x / F;
  float c = cos(pose.z), sn = sin(pose.z);
  float den = sn * k - c;
  if (abs(den) < 1e-5) return vec4(0.0);
  float A = pose.x, B = F + pose.y;
  float s = (A - B * k) / den;
  float t = B + s * sn;
  if (t < 4.0) return vec4(0.0);
  float y = t * ps.y / F;
  float dsdk = (B * c - A * sn) / (den * den);
  float fs = min(abs(dsdk / F) * fx, 48.0);
  float fyc = min(t / F * fy, 48.0);
  vec2 p = vec2(s, y);
  float d = sdRound(p, vec2(CW, CH) * 0.5, CR);
  vec2 q = abs(p) - vec2(CW, CH) * 0.5 + CR;
  vec2 n = q.x > q.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  if (q.x > 0.0 && q.y > 0.0) n = normalize(q);
  float fp = length(vec2(fs * n.x, fyc * n.y)) + 1e-4;
  if (d > fp) return vec4(0.0);
  float cov = clamp(0.5 - d / fp, 0.0, 1.0);
  if (cov <= 0.0) return vec4(0.0);
  vec2 uv = vec2(s / CW + 0.5, 0.5 - y / CH);
  vec4 tex = textureGrad(uTex, vec3(uv, pose.w), vec2(fs / CW, 0.0), vec2(0.0, fyc / CH));
  depth = t;
  return vec4(tex.rgb, 1.0) * cov;
}

vec4 scene(vec2 ps, float fx, float fy, int base){
  vec4 col[4];
  float dep[4];
  for (int i = 0; i < 4; i++) col[i] = shadeCard(uPose[base + i], ps, fx, fy, dep[i]);
  for (int i = 0; i < 3; i++)
    for (int j = 0; j < 3; j++)
      if (j < 3 - i && dep[j] > dep[j+1]) {
        float td = dep[j]; dep[j] = dep[j+1]; dep[j+1] = td;
        vec4 tc = col[j]; col[j] = col[j+1]; col[j+1] = tc;
      }
  vec4 acc = vec4(0.0);
  for (int i = 0; i < 4; i++) acc += (1.0 - acc.a) * col[i];
  return acc;
}

vec4 glowAt(vec2 pu, float halfH, int base){
  vec4 sum = vec4(0.0);
  float gH = min(halfH, 288.0);
  float dy = min(abs((gH - 11.0) - pu.y), abs(pu.y + (gH - 12.0)));
  if (dy > 40.0) return sum;
  for (int i = 0; i < 4; i++){
    vec3 sh = uGlowShape[base + i];
    if (sh.z <= 0.0) continue;
    float E = exp(-pow(abs(pu.x - sh.x) / sh.y, 4.0));
    if (E < 0.002) continue;
    float v = exp(-pow(dy / (18.5 * (0.45 + 0.55 * sqrt(E))), 3.0));
    float w = sh.z * E * v;
    sum += vec4(uGlowCol[base + i] * w, w);
  }
  return sum;
}

vec4 render(vec2 pu, float halfH, int base){
  float au = abs(pu.x);
  float px = 1.0 / uUnit;
  vec4 g = glowAt(pu, halfH, base);
  float glowA = clamp(g.a * 0.45, 0.0, 0.55);
  vec3 glowCol = g.a > 0.0 ? (g.rgb / g.a) * glowA : vec3(0.0);
  vec4 bg = vec4(glowCol, glowA);

  if (au < 236.0 || uWarp <= 0.0) {
    vec4 c = scene(pu, px, px, base);
    return vec4(c.rgb + (1.0 - c.a) * bg.rgb, c.a + (1.0 - c.a) * bg.a);
  }

  float e = 0.064 * uWarp * smoothstep(275.0, 360.0, au);
  float S0 = lensS(au);
  float sg = pu.x < 0.0 ? -1.0 : 1.0;
  float blur = 1.0 + 30.0 * pow(smoothstep(240.0, 340.0, au), 1.5) * uWarp;
  float fyb = 1.0 + 15.0 * smoothstep(280.0, 352.0, au) * uWarp;
  float gain = 1.0 + 0.17 * smoothstep(285.0, 350.0, au) * uWarp;

  vec3 accRgb;
  vec3 accA;
  for (int ch = 0; ch < 3; ch++){
    float off = uWarp * (ch == 0 ? -20.92 : (ch == 1 ? 0.0 : 11.91));
    float h = lensH(au) + off * smoothstep(289.8, 344.9, au);
    float h0 = lensH(au - 0.5) + off * smoothstep(289.8, 344.9, au - 0.5);
    float h1 = lensH(au + 0.5) + off * smoothstep(289.8, 344.9, au + 0.5);
    float fx = px * max(abs(h1 - h0), 0.02) * blur;
    float S = S0 * (ch == 0 ? 1.0 + e : (ch == 1 ? 1.0 : 1.0 - e));
    vec4 c = scene(vec2(sg * h, pu.y / S), fx, px / S * fyb, base);
    c.rgb = min(c.rgb * gain, vec3(c.a));
    accRgb[ch] = c.rgb[ch] + (1.0 - c.a) * bg.rgb[ch];
    accA[ch] = c.a + (1.0 - c.a) * bg.a;
  }
  float finalA = max(accA.r, max(accA.g, accA.b));
  return vec4(accRgb, finalA);
}

void main(){
  vec2 fc = gl_FragCoord.xy;
  vec2 pu = (fc - 0.5 * uRes) / uUnit;
  float ca = cos(uTilt), sa = sin(uTilt);
  pu = mat2(ca, sa, -sa, ca) * pu;
  float halfH = 0.5 * uRes.y / uUnit;
  vec4 col = render(pu, halfH, 0);
  if (uMix > 0.0) col = mix(col, render(pu, halfH, 4), uMix);
  float au = abs(pu.x);
  float hfade = 1.0 - smoothstep(680.0, 950.0, au);
  float vfade = 1.0 - smoothstep(halfH - 28.0, halfH - 4.0, abs(pu.y));
  float fade = min(hfade, vfade);
  outColor = vec4(col.rgb * col.a * fade, col.a * fade);
}`;;

function createGL(canvas) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: false });
  if (!gl) return null;
  const sh = (type, src) => { const s = gl.createShader(type); if (!s) return null; gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, vs); gl.attachShader(prog, fs);
  gl.bindAttribLocation(prog, 0, "aPos");
  gl.linkProgram(prog);
  const ext = gl.getExtension("KHR_parallel_shader_compile");
  const finish = () => {
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const attr = gl.getAttribLocation(prog, 'aPos'); gl.enableVertexAttribArray(attr); gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 0, 0);
    const tex = gl.createTexture(); const loc = {};
    for (const n of ["uTex", "uRes", "uUnit", "uPose", "uGlowCol", "uGlowShape", "uWarp", "uMix", "uTilt"]) loc[n] = gl.getUniformLocation(prog, n);
    const aniso = gl.getExtension("EXT_texture_filter_anisotropic"); tex.aniso = aniso;
    return { gl, prog, tex, loc, layers: 0, texW: 0 };
  };
  if (!ext) return finish();
  const st = { gl, prog, tex: null, loc: null, layers: 0, texW: 0, pending: true };
  st.poll = () => {
    if (!gl.getProgramParameter(prog, ext.COMPLETION_STATUS_KHR)) return st;
    delete st.pending; delete st.poll;
    const r = finish();
    if (!r) return null;
    st.tex = r.tex; st.loc = r.loc;
    return st;
  };
  return st;
}

function uploadCards(st, canvases) {
  const { gl, tex } = st;
  const w = canvases[0].width, h = canvases[0].height;
  st._upGen = (st._upGen || 0) + 1; const gen = st._upGen;
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
  if (st.layers !== canvases.length) gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA8, w, h, canvases.length, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  let i = 0;
  const step = () => {
    if (gen !== st._upGen) return;
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, w, h, 1, gl.RGBA, gl.UNSIGNED_BYTE, canvases[i]);
    i++;
    if (i < canvases.length) { setTimeout(step, 0); return; }
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const an = tex.aniso; if (an) gl.texParameterf(gl.TEXTURE_2D_ARRAY, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    st.layers = canvases.length; st.texW = w;
  };
  step();
}

function drawFallback(ctx, w, h, unit, poses, canvases, bg, glows) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const gH = Math.min(h / 2 / unit, 288);
  for (const p of poses) {
    if (p.layer < 0) continue;
    const [mu, r, amp] = glowShape(p.pose);
    const a = Math.min(1, amp) * 0.9;
    if (a < 0.01) continue;
    const rx = r * 1.35 * unit;
    const col = glows[p.layer] || [127, 208, 240];
    const rgb = `${col[0]}, ${col[1]}, ${col[2]}`;
    for (const yy of [h / 2 - (gH - 11) * unit, h / 2 + (gH - 12) * unit]) {
      ctx.save();
      ctx.translate(w / 2 + mu * unit, yy);
      ctx.scale(1, (20 * unit) / rx);
      const rg = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
      rg.addColorStop(0, `rgba(${rgb}, ${a})`);
      rg.addColorStop(0.55, `rgba(${rgb}, ${a * 0.55})`);
      rg.addColorStop(1, `rgba(${rgb}, 0)`);
      ctx.fillStyle = rg;
      ctx.fillRect(-rx, -rx, rx * 2, rx * 2);
      ctx.restore();
    }
  }
  const proj = (X, Zb, Y) => {
    const D = FOCAL + Zb;
    return [w / 2 + ((X * FOCAL) / D) * unit, h / 2 - ((Y * FOCAL) / D) * unit];
  };
  const items = poses
    .filter((p) => p.layer >= 0)
    .map((p) => ({ ...p, depth: p.pose[1] }))
    .sort((a, b) => b.depth - a.depth);
  const strips = 32;
  const eps = 1.5 / Math.max(unit, 0.25);
  const half = CW / 2;
  const edgeY = (sv) => {
    const dx = Math.abs(sv) - (half - CR);
    if (dx <= 0) return CH / 2;
    return CH / 2 - CR + Math.sqrt(Math.max(0, CR * CR - Math.min(dx, CR) ** 2));
  };
  for (const it of items) {
    const [cx, zb, psi] = it.pose;
    const cv = canvases[it.layer];
    if (!cv) continue;
    const tpu = cv.width / CW;
    const cs = Math.cos(psi);
    const sn = Math.sin(psi);
    const at = (sv, y) => proj(cx + sv * cs, zb + sv * sn, y);
    for (let i = 0; i < strips; i++) {
      const s0 = -half + (CW * i) / strips - (i > 0 ? eps : 0);
      const s1 = -half + (CW * (i + 1)) / strips + (i < strips - 1 ? eps : 0);
      if (FOCAL + zb + s0 * sn < 10 || FOCAL + zb + s1 * sn < 10) continue;
      const n = Math.abs(s0) > half - CR - 1 || Math.abs(s1) > half - CR - 1 ? 6 : 1;
      ctx.save();
      ctx.beginPath();
      for (let k = 0; k <= n; k++) {
        const sv = Math.max(-half, Math.min(half, s0 + ((s1 - s0) * k) / n));
        const pt = at(sv, edgeY(sv));
        if (k === 0) ctx.moveTo(pt[0], pt[1]);
        else ctx.lineTo(pt[0], pt[1]);
      }
      for (let k = n; k >= 0; k--) {
        const sv = Math.max(-half, Math.min(half, s0 + ((s1 - s0) * k) / n));
        const pt = at(sv, -edgeY(sv));
        ctx.lineTo(pt[0], pt[1]);
      }
      ctx.closePath();
      ctx.clip();
      const sm = (s0 + s1) / 2;
      const tl = at(s0, CH / 2);
      const tr = at(s1, CH / 2);
      const mt = at(sm, CH / 2);
      const mb = at(sm, -CH / 2);
      const sx0 = (s0 + half) * tpu;
      const sw = (s1 - s0) * tpu;
      const ov = 1.025;
      const a = (tr[0] - tl[0]) / sw;
      const b = (tr[1] - tl[1]) / sw;
      const c = ((mb[0] - mt[0]) / cv.height) * ov;
      const d = ((mb[1] - mt[1]) / cv.height) * ov;
      const smx = (sm + half) * tpu;
      const ox = (mt[0] + mb[0]) / 2 - a * smx - c * (cv.height / 2);
      const oy = (mt[1] + mb[1]) / 2 - b * smx - d * (cv.height / 2);
      ctx.setTransform(a, b, c, d, ox, oy);
      const x0 = Math.max(0, sx0 - 1);
      const x1 = Math.min(cv.width, sx0 + sw + 1);
      ctx.drawImage(cv, x0, 0, x1 - x0, cv.height, x0, 0, x1 - x0, cv.height);
      ctx.restore();
    }
  }
}

// Glassy Coverflow module: a lightweight CSS 3D carousel replacing the WebGL warp carousel.
// Cards are plain DOM elements (2:3 poster ratio), positioned with the exact motion formulas:
//   Desktop: x = offset*206, z = -min(|offset|,3)*130, rotateY = -clamp(offset*30,-42,42)deg, scale = 1-min(|offset|,3)*.08
//   Mobile : 34deg diagonal track, step 148, upright cards, zero curve
// ===== Glassy Coverflow (GC) — new spec =====
// Motion code exactly as given: initGlassyCoverflow + auto-rotate, hover pause, rAF render, transitions.
function initGlassyCoverflow({ stageEl, cardEls, onActiveChange }) {
  const TILT_RAD = (34 * Math.PI) / 180;
  const UX = Math.cos(TILT_RAD);
  const UY = -Math.sin(TILT_RAD);

  let index = 0;
  let dragOffset = 0;
  let dragState = null;
  let isHovered = false;
  let autoTimer = null;

  const isMobile = () => window.innerWidth < 768;

  function render() {
    const mobile = isMobile();
    const step = mobile ? 148 : 206;
    const count = cardEls.length;
    const half = count / 2;

    cardEls.forEach((el, i) => {
      let d = i - index;
      if (d > half) d -= count;
      if (d < -half) d += count;

      const offset = d + dragOffset;
      const abs = Math.abs(offset);

      el.dataset.active = i === index ? "true" : "false";
      el.style.zIndex = String(20 - Math.round(abs * 3));
      el.style.opacity =
        abs > 2.4 ? "0" : String(Math.max(0, 1 - abs * (mobile ? 0.28 : 0.16)));

      if (mobile) {
        // Straight 34deg diagonal track, upright cards, zero curve
        const along = offset * step;
        const x = along * UX;
        const y = along * UY;
        const z = -Math.min(abs, 3) * 60;
        const sc = 1 - Math.min(abs, 3) * 0.12;
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) scale(${sc.toFixed(3)})`;
      } else {
        // Desktop horizontal 3D coverflow
        const x = offset * step;
        const z = -Math.min(abs, 3) * 130;
        const ry = -Math.max(-42, Math.min(42, offset * 30));
        const sc = 1 - Math.min(abs, 3) * 0.08;
        el.style.transform = `translate3d(${x.toFixed(1)}px, 0px, ${z.toFixed(1)}px) rotateY(${ry.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
      }
    });

    onActiveChange?.(index);
  }

  function goTo(nextIdx) {
    const count = cardEls.length;
    index = ((nextIdx % count) + count) % count;
    dragOffset = 0;
    requestAnimationFrame(render);
    restartAuto();
  }

  function restartAuto() {
    clearInterval(autoTimer);
    autoTimer = setInterval(() => {
      if (!document.hidden && !dragState && !isHovered) {
        goTo(index + 1);
      }
    }, 3400);
  }

  stageEl.addEventListener("pointerenter", () => { isHovered = true; });
  stageEl.addEventListener("pointerleave", () => { isHovered = false; });

  stageEl.addEventListener("pointerdown", (e) => {
    dragState = { x: e.clientX, y: e.clientY };
    stageEl.dataset.dragging = "true";
    stageEl.setPointerCapture?.(e.pointerId);
  });

  stageEl.addEventListener("pointermove", (e) => {
    if (!dragState) return;
    const dx = e.clientX - dragState.x;
    const dy = e.clientY - dragState.y;
    const mobile = isMobile();
    const dist = mobile ? dx * UX + dy * UY : dx;
    dragOffset = Math.max(-1.2, Math.min(1.2, dist / (mobile ? 150 : 205)));
    render();
  });

  function endDrag() {
    if (!dragState) return;
    const off = dragOffset;
    dragState = null;
    stageEl.dataset.dragging = "false";
    if (off < -0.22) goTo(index + 1);
    else if (off > 0.22) goTo(index - 1);
    else {
      dragOffset = 0;
      requestAnimationFrame(render);
      restartAuto();
    }
  }

  stageEl.addEventListener("pointerup", endDrag);
  stageEl.addEventListener("pointercancel", endDrag);
  window.addEventListener("resize", render);

  render();
  restartAuto();
  const pause = () => { clearInterval(autoTimer); autoTimer = null; };
  const play = () => { if (!autoTimer) restartAuto(); };
  return { goTo, next: () => goTo(index + 1), prev: () => goTo(index - 1), pause, play, isPlaying: () => !!autoTimer };
}

// Build the GC card DOM ONCE (never rebuilt on slide change) and wire it up.
function mountGlassyCoverflow(host, opt = {}) {
  if (!host) return () => {};
  const cards = (opt.cards || []).slice();
  if (!cards.length) return () => {};
  const n = cards.length;

  host.innerHTML = '';
  const stage = document.createElement('div');
  stage.className = 'gc-stage';
  stage.setAttribute('tabindex', '0');
  stage.setAttribute('role', 'region');
  stage.setAttribute('aria-label', 'Featured sticker carousel');

  // ambient accent glow behind the stage (cross-fades to the active card's accent, 28% mix)
  const amb = document.createElement('div');
  amb.className = 'gc-ambient';
  stage.appendChild(amb);

  const track = document.createElement('div');
  track.className = 'gc-track';
  stage.appendChild(track);
  host.appendChild(stage);

  const cardEls = cards.map((c, i) => {
    const a = document.createElement('a');
    a.className = 'gc-card';
    a.href = c.href || ('#' + (c.slug || ''));
    a.setAttribute('aria-label', (c.name || c.title || '') + ': ' + (c.title || ''));
    a.style.setProperty('--gc-glow', c.glow || '#7fd0f0');
    a.style.setProperty('--gc-accent', c.accent || '#facc15');
    a.style.setProperty('--gc-deep', c.mesh ? c.mesh[c.mesh.length - 1] : '#111');
    a.innerHTML = `
      <span class="gc-art">
        <span class="gc-top"><small>${(c.name || c.title || '').replace(/</g, '&lt;')}</small><i>${String(i + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}</i></span>
        <img loading="lazy" src="${c.image || ''}" alt="" onerror="this.style.display='none'">
      </span>
      <span class="gc-meta"><span><strong>${(c.title || '').replace(/</g, '&lt;')}</strong><span>${c.count ? c.count + ' designs' : 'Laptop sticker'}</span></span><span class="gc-price">GH₵3</span></span>`;
    track.appendChild(a);
    return a;
  });

  const dock = document.createElement('div');
  dock.className = 'gc-dock';
  dock.innerHTML = '<span class="gc-pos"><b id="gcPosNum">01</b> / <span id="gcPosTotal">' + String(n).padStart(2, '0') + '</span></span>'
    + '<button id="gcBtnPrev" type="button" aria-label="Previous pack"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg></button>'
    + '<button id="gcBtnPlay" class="gc-play" type="button" aria-label="Pause auto-slide"><svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg></button>'
    + '<button id="gcBtnNext" type="button" aria-label="Next pack"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg></button>';
  host.appendChild(dock);

  const posNum = dock.querySelector('#gcPosNum');

  const api = initGlassyCoverflow({
    stageEl: stage,
    cardEls,
    onActiveChange: (idx) => {
      if (posNum) posNum.textContent = String(idx + 1).padStart(2, '0');
      const c = cards[idx] || {};
      amb.style.background = `radial-gradient(circle at 50% 55%, color-mix(in srgb, ${c.glow || '#7fd0f0'} 28%, transparent), transparent 68%)`;
    },
  });

  dock.querySelector('#gcBtnPrev').addEventListener('click', (e) => { e.preventDefault(); api.prev(); });
  dock.querySelector('#gcBtnNext').addEventListener('click', (e) => { e.preventDefault(); api.next(); });

  const playBtn = dock.querySelector('#gcBtnPlay');
  const playSvg = '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
  const pauseSvg = '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
  let playing = true;
  playBtn.addEventListener('click', (e) => {
    e.preventDefault();
    playing = !playing;
    if (playing) { api.play(); playBtn.innerHTML = playSvg; playBtn.setAttribute('aria-label', 'Pause auto-slide'); }
    else { api.pause(); playBtn.innerHTML = pauseSvg; playBtn.setAttribute('aria-label', 'Play auto-slide'); }
  });

  stage.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); api.next(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); api.prev(); }
  });

  return () => { host.innerHTML = ''; };
}

// ===== GC styles (injected once) =====
(function () {
  if (document.getElementById('gc-css')) return;
  var s = document.createElement('style');
  s.id = 'gc-css';
  s.textContent = `
  #hero-warp-root{min-height:0 !important;text-align:center}
  .gc-stage{position:relative;height:clamp(360px,76vw,520px);overflow:hidden;perspective:1100px;perspective-origin:50% 50%;touch-action:pan-y;outline:none}
  .gc-track{position:absolute;left:50%;top:50%;width:0;height:0;transform-style:preserve-3d}
  .gc-ambient{position:absolute;inset:-10% 0;pointer-events:none;z-index:0;filter:blur(40px);opacity:.9;transition:background .6s ease}
  .gc-card{position:absolute;left:0;top:0;width:248px;aspect-ratio:2/3;margin-left:-124px;margin-top:-186px;padding:8px;border-radius:18px;border:1px solid rgba(255,255,255,.16);background:rgba(18,18,16,.88);color:#f8fafc;box-shadow:inset 0 1px rgba(255,255,255,.14),0 20px 44px rgba(0,0,0,.68);backface-visibility:hidden;will-change:transform,opacity;display:flex;flex-direction:column;cursor:pointer;text-decoration:none;overflow:hidden;transition:transform .65s cubic-bezier(.22,1,.36,1),opacity .45s ease,border-color .25s ease,box-shadow .35s ease}
  .gc-card[data-active="true"]{border-color:rgba(255,255,255,.55);box-shadow:inset 0 1px rgba(255,255,255,.24),0 24px 64px -10px rgba(0,0,0,.85),0 0 40px color-mix(in srgb,var(--gc-glow) 35%,transparent)}
  .gc-stage[data-dragging="true"] .gc-card{transition:none}
  .gc-art{position:relative;flex:1;border-radius:12px;overflow:hidden;display:block;background:radial-gradient(circle at 32% 22%,var(--gc-glow),var(--gc-deep) 80%)}
  .gc-art:after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(135deg,rgba(255,255,255,.22) 0%,transparent 60%)}
  .gc-art img{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);max-width:86%;max-height:82%;object-fit:contain;filter:drop-shadow(0 14px 26px rgba(0,0,0,.55));z-index:1}
  .gc-top{position:absolute;left:8px;right:8px;top:8px;z-index:2;display:flex;justify-content:space-between;align-items:center;font:700 9px var(--mono);letter-spacing:.1em;text-transform:uppercase;color:#fff}
  .gc-top small{background:rgba(0,0,0,.5);backdrop-filter:blur(4px);border:1px solid rgba(255,255,255,.2);border-radius:999px;padding:2px 7px;max-width:64%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .gc-top i{font-style:normal;background:rgba(0,0,0,.5);backdrop-filter:blur(4px);border:1px solid rgba(255,255,255,.2);border-radius:999px;padding:2px 7px}
  .gc-meta{display:flex;align-items:flex-end;justify-content:space-between;gap:8px;padding:10px 4px 2px}
  .gc-meta strong{display:block;font-size:14px;font-weight:600;color:#fff;line-height:1.2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .gc-meta span{display:block;font-size:11px;color:#a1a1aa}
  .gc-meta>span:first-child{min-width:0}
  .gc-price{flex:none;display:inline-block !important;font:800 11px var(--sans,Inter),sans-serif;color:#facc15;background:rgba(0,0,0,.55);backdrop-filter:blur(4px);border:1px solid rgba(255,255,255,.2);border-radius:999px;padding:3px 8px}
  .gc-dock{display:inline-flex;align-items:center;gap:8px;margin:16px auto 12px;padding:6px 6px 6px 16px;border-radius:9999px;background:rgba(18,18,16,.82);border:1px solid rgba(255,255,255,.14);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);position:relative;z-index:7}
  .gc-pos{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;font-variant-numeric:tabular-nums;color:#a1a1aa;padding-right:12px;border-right:1px solid rgba(255,255,255,.15)}
  .gc-pos b{color:#fff}
  .gc-dock button{width:36px;height:36px;border-radius:9999px;border:0;background:transparent;color:#fff;display:grid;place-items:center;cursor:pointer;transition:background-color .2s ease}
  .gc-dock button:hover{background:rgba(255,255,255,.12)}
  .gc-dock button.gc-play{background:rgba(255,255,255,.10)}
  /* ---- force rounded corners past the global *,*{border-radius:0!important} rule ---- */
  .gc-card, .gc-card[class], [class*="gc-card"], .coverflow-card{border-radius:18px !important;overflow:hidden !important}
  .gc-card > div:first-child, .gc-card img, .gc-art, .gc-card .gc-art{border-radius:12px !important;overflow:hidden !important}
  .gc-card .gc-pill, .gc-card .gc-price, .gc-card .gc-top small, .gc-card .gc-top i, .gc-dock, .gc-dock button{border-radius:9999px !important}
  .gc-dock{margin-top:-12px !important;margin-bottom:12px !important;display:inline-flex !important;align-items:center !important;border-radius:9999px !important;background:rgba(18,18,16,.82) !important;border:1px solid rgba(255,255,255,.14) !important;backdrop-filter:blur(16px) !important;-webkit-backdrop-filter:blur(16px) !important}
  .gc-dock button{width:36px !important;height:36px !important;border-radius:9999px !important}
  /* ---- bigger cards (without growing the stage) ---- */
  .gc-card{width:272px !important;margin-left:-136px !important;margin-top:-204px !important}
  /* ---- active card edge glow ---- */
  .gc-card[data-active="true"]{border-color:rgba(255,255,255,.6) !important;box-shadow:inset 0 1px rgba(255,255,255,.28),0 24px 64px -10px rgba(0,0,0,.9),0 0 0 1px color-mix(in srgb,var(--gc-glow) 45%,transparent),0 0 28px color-mix(in srgb,var(--gc-glow) 45%,transparent),0 0 60px color-mix(in srgb,var(--gc-glow) 30%,transparent) !important}
  @media (max-width:767px){
    .gc-card{width:204px;margin-left:-102px;margin-top:-153px}
    .gc-stage{height:clamp(360px,88vw,470px)}
    .gc-card{width:226px !important;margin-left:-113px !important;margin-top:-170px !important}
    .gc-dock{margin-top:-6px !important}
  }
  `;
  document.head.appendChild(s);
})();

// Expose mount for the home view (called from vHome's heavy init)
window.__mountGC = mountGlassyCoverflow;

function mountWarpCarousel(host, opt = {}) {
  if (!host) return () => {};
  const canvas = document.createElement('canvas');
  canvas.className = 'warp-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  host.appendChild(canvas);
  const font = opt.font || '"Inter","SF Pro Display","SF Pro Text",-apple-system,BlinkMacSystemFont,system-ui,"Helvetica Neue",Arial,sans-serif';
  const src = opt.cards && opt.cards.length ? opt.cards : WARP_CAROUSEL_CARDS;
  const list = [];
  while (list.length < 4) list.push(...src);
  const N = list.length;
  const realCount = src.length;
  const stepN = Math.max(1, Math.round(opt.step || 2));
  const gap = Math.max(0.5, opt.interval || 3.6667);
  const background = opt.background || '#f0f0f0';
  const warp = opt.warp === undefined ? 1 : opt.warp;
  const seconds = opt.seconds;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = matchMedia('(max-width:767px)').matches;
  const tiltRad = coarse ? 34 * Math.PI / 180 : 0;
  const mod = (a, n) => ((a % n) + n) % n;
  let current = opt.defaultIndex || 0;
  const startIdx = current;
  let lastIndex = current;
  const L = { P: current, from: current, to: current, t0: 0, n: STEP_FRAMES, v: 0, mode: 'rest', nextAuto: Infinity, autoPending: false, fadeFrom: current, fadeT0: 0, dragX: 0, dragP: 0, downX: 0, moved: false, lastT: 0, visible: true, hiddenAt: 0 };
  let gls = null;
  let ctx2d = null;
  let cardCanvases = [];
  let texW = 0;
  let _paintGen = 0;
  let raf = 0;
  let disposed = false;
  const bg = parseColor(background, [240, 240, 240]);
  const glowOverride = opt.glow ? parseColor(opt.glow) : null;
  const glowCols = list.map((c) => glowOverride || parseColor(c.glow || '#7fd0f0'));
  function paintAll(w) {
    _paintGen++; const gen = _paintGen;
    cardCanvases = list.map((card) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = Math.round((w * CH) / CW); return cv; });
    texW = w; let i = 0;
    const step = () => { if (gen !== _paintGen || disposed) return; paintCard(cardCanvases[i], list[i], font); i++; if (i < cardCanvases.length) { setTimeout(step, 0); return; } if (gls && !gls.pending) uploadCards(gls, cardCanvases); };
    step();
  }
  let W = 0;
  let H = 0;
  let unit = 1;
  function resize() {
    const r = host.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(2, Math.round(r.width * dpr));
    H = Math.max(2, Math.round(r.height * dpr));
    if (canvas.width !== W) canvas.width = W;
    if (canvas.height !== H) canvas.height = H;
    unit = coarse ? Math.min(W / 790, H / 540) : Math.min(W / 720, Math.min(H, 560) / 410);
    const want = Math.min(768, Math.max(192, Math.round(CW * unit * 1.15)));
    if (want !== texW) paintAll(want);
  }
  function triggerSpin(prev) {
    const delta = current - prev;
    if (delta === 0) return;
    let dl = delta;
    if (Math.abs(dl) > realCount / 2) dl -= Math.sign(dl) * realCount;
    const now = performance.now() / 1000;
    const fromAuto = L.autoPending;
    L.autoPending = false;
    if (reduced) {
      L.fadeFrom = L.P;
      L.P = Math.round(L.P) + dl;
      L.mode = 'fade';
      L.fadeT0 = now;
    } else if (L.mode !== 'spring') {
      const base = Math.round(L.P - DRIFT) + dl;
      L.from = L.P;
      L.to = base + DRIFT;
      L.t0 = now;
      L.n = fromAuto ? gap * 30 : STEP_FRAMES;
      L.mode = 'spin';
    }
    if (!fromAuto) L.nextAuto = now + gap;
    kick();
  }
  function request(next) {
    const prev = lastIndex;
    lastIndex = mod(next, realCount);
    current = lastIndex;
    triggerSpin(prev);
  }
  function poseSet(P) {
    const ids = Array.from({ length: N }, (_, c) => ({ c, q: mod(c - P + N / 2, N) - N / 2 }))
      .sort((a, b) => Math.abs(a.q) - Math.abs(b.q))
      .slice(0, 4);
    return ids.map(({ c, q }) => (Math.abs(q) > 2.05 ? { pose: [0, 0, 0], layer: -1 } : { pose: poseAt(q), layer: c }));
  }
  function progressAt(now) {
    if (seconds !== undefined) {
      if (reduced) {
        const k = seconds < LEAD ? 0 : Math.floor((seconds - LEAD) / gap) + 1;
        return { P: startIdx + k * stepN, Pb: 0, mix: 0 };
      }
      return { P: autoplayProgress(seconds, startIdx, stepN, gap), Pb: 0, mix: 0 };
    }
    if (L.mode === 'spin') {
      const f = (now - L.t0) * 30;
      L.P = L.from + (L.to - L.from) * spinN(f, L.n);
      if (f >= L.n) L.mode = 'rest';
    } else if (L.mode === 'spring') {
      const dt = Math.min(0.034, Math.max(0, now - L.lastT));
      L.lastT = now;
      for (let i = 0; i < 4; i++) {
        const acc = -60 * (L.P - L.to) - 13 * L.v;
        L.v += (acc * dt) / 4;
        L.P += (L.v * dt) / 4;
      }
      if (Math.abs(L.P - L.to) < 4e-4 && Math.abs(L.v) < 3e-3) {
        L.P = L.to;
        L.v = 0;
        L.mode = 'rest';
      }
    } else if (L.mode === 'fade') {
      const m = Math.min(1, (now - L.fadeT0) / 0.45);
      if (m >= 1) L.mode = 'rest';
      return { P: L.P, Pb: L.fadeFrom, mix: 1 - m * m * (3 - 2 * m) };
    }
    return { P: L.P, Pb: 0, mix: 0 };
  }
  const poseArr = new Float32Array(32);
  const glowArr = new Float32Array(24);
  const shapeArr = new Float32Array(24);
  function fill(set, off) {
    set.forEach((s, i) => {
      const j = off + i;
      poseArr[j * 4] = s.pose[0];
      poseArr[j * 4 + 1] = s.pose[1];
      poseArr[j * 4 + 2] = s.pose[2];
      poseArr[j * 4 + 3] = s.layer;
      const gc = s.layer >= 0 ? glowCols[s.layer] : [255, 255, 255];
      glowArr[j * 3] = gc[0] / 255;
      glowArr[j * 3 + 1] = gc[1] / 255;
      glowArr[j * 3 + 2] = gc[2] / 255;
      const gs = s.layer >= 0 ? glowShape(s.pose) : [0, 1, 0];
      shapeArr[j * 3] = gs[0];
      shapeArr[j * 3 + 1] = gs[1];
      shapeArr[j * 3 + 2] = gs[2];
    });
  }
  function draw(now) {
    if (disposed) return;
    try {
    const { P, Pb, mix } = progressAt(now);
    const setA = poseSet(P);
    if (gls) {
      const { gl, prog, loc } = gls;
      gl.viewport(0, 0, W, H);
      gl.useProgram(prog);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      fill(setA, 0);
      if (mix > 0) fill(poseSet(Pb), 4);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, gls.tex);
      gl.uniform1i(loc.uTex, 0);
      gl.uniform2f(loc.uRes, W, H);
      gl.uniform1f(loc.uUnit, unit);
      gl.uniform4fv(loc.uPose, poseArr);
      gl.uniform3fv(loc.uGlowCol, glowArr);
      gl.uniform3fv(loc.uGlowShape, shapeArr);
      gl.uniform1f(loc.uWarp, Math.max(0, Math.min(1, warp)));
      gl.uniform1f(loc.uMix, 0.0);
      if (loc.uTilt) gl.uniform1f(loc.uTilt, tiltRad);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    } else if (ctx2d) {
      const css = background === 'transparent' ? 'transparent' : `rgb(${bg[0]}, ${bg[1]}, ${bg[2]})`;
      drawFallback(ctx2d, W, H, unit, setA, cardCanvases, css, glowCols);
      if (mix > 0) {
        ctx2d.globalAlpha = mix;
        drawFallback(ctx2d, W, H, unit, poseSet(Pb), cardCanvases, css, glowCols);
        ctx2d.globalAlpha = 1;
      }
    }
    } catch (err) {
      console.error('warp draw failed, falling back to 2D', err);
      if (gls) {
        try { gls.gl.deleteTexture(gls.tex); gls.gl.deleteProgram(gls.prog); } catch (e) {}
        gls = null;
        ctx2d = canvas.getContext('2d');
      }
    }
  }
  function loop() {
    raf = 0;
    if (disposed || !L.visible) return;
    const now = performance.now() / 1000;
    if (seconds === undefined && opt.autoplay !== false && L.mode !== 'drag' && L.mode !== 'spring' && now >= L.nextAuto) {
      L.nextAuto = Math.max(L.nextAuto + gap, now + gap * 0.5);
      L.autoPending = true;
      request(lastIndex + stepN);
    }
    draw(now);
    const busy = seconds === undefined && (L.mode !== 'rest' || opt.autoplay !== false);
    if (busy) raf = requestAnimationFrame(loop);
  }
  function kick() {
    if (!raf && !disposed && L.visible) raf = requestAnimationFrame(loop);
  }
  const t0 = performance.now() / 1000;
  if (opt.autoplay !== false && !reduced && seconds === undefined) {
    L.from = current - stepN + DRIFT;
    L.to = current + DRIFT;
    L.t0 = t0 - REST_PHASE / 30;
    L.n = STEP_FRAMES;
    L.mode = 'spin';
    L.P = L.from + (L.to - L.from) * spin(REST_PHASE);
    L.nextAuto = t0 + LEAD;
  } else {
    L.nextAuto = t0 + gap;
  }
  gls = createGL(canvas);
  let glPending = false;
  if (gls && gls.pending) { glPending = true; const poll = () => { if (disposed) return; const r = gls.poll(); if (r) { gls = r; glPending = false; if (gls) { gls.gl.enable(gls.gl.BLEND); gls.gl.blendFunc(gls.gl.ONE, gls.gl.ONE_MINUS_SRC_ALPHA); texW = 0; resize(); draw(performance.now() / 1000); } else { ctx2d = canvas.getContext('2d'); } } else { setTimeout(poll, 0); } }; setTimeout(poll, 0); gls = null; }
  else if (gls) { gls.gl.enable(gls.gl.BLEND); gls.gl.blendFunc(gls.gl.ONE, gls.gl.ONE_MINUS_SRC_ALPHA); }
  if (!gls && !glPending) ctx2d = canvas.getContext('2d');
  const paintOneForImage = (u) => {
  let any = false;
  list.forEach((card, i) => {
    if (card.image === u && cardCanvases[i]) {
      paintCard(cardCanvases[i], card, font);
      any = true;
      if (gls) {
        const gl = gls.gl, tex = gls.tex;
        gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
        try { gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, cardCanvases[i].width, cardCanvases[i].height, 1, gl.RGBA, gl.UNSIGNED_BYTE, cardCanvases[i]); } catch (e) {}
      }
    }
  });
  if (any && !gls && !glPending) draw(performance.now() / 1000);
};
  const HIMGS=list.map(c=>c.image).filter(Boolean);if(HIMGS.length){const C=window.IMGCACHE||(window.IMGCACHE={});let pend=HIMGS.length;const paint2=()=>{texW=0;resize();draw(performance.now()/1000);};HIMGS.forEach(u=>{const im=new Image();if(u.indexOf('http')===0)im.crossOrigin='anonymous';im.onload=()=>{pend--;C[u]=im;paintOneForImage(u);};im.onerror=()=>{const fb=list.filter(c=>c.image===u&&c.fb);if(fb.length){const f=fb[0].fb.image;fb.forEach(c=>{Object.assign(c,c.fb);delete c.fb;});const a=new Image();a.onload=()=>{pend--;C[f]=a;paintOneForImage(f);};a.onerror=()=>{pend--;if(pend===0)paint2();};C[f]=a;a.src=f;return;}pend--;if(pend===0)paint2();};C[u]=im;im.src=u;});if(HIMGS.length)setTimeout(()=>{if(pend>0)paint2();},2600);}
  resize();
  const ro = new ResizeObserver(() => {
    resize();
    draw(performance.now() / 1000);
  });
  ro.observe(host);
  let inView = true;
  function setVisible(vis) {
    const now = performance.now() / 1000;
    if (vis === L.visible) return;
    if (!vis) L.hiddenAt = now;
    else {
      const dt = now - L.hiddenAt;
      L.t0 += dt;
      L.fadeT0 += dt;
      L.nextAuto += dt;
      L.lastT = now;
    }
    L.visible = vis;
    if (vis) kick();
  }
  const io = new IntersectionObserver((es) => {
    inView = es.some((e) => e.isIntersecting);
    setVisible(inView && document.visibilityState === 'visible');
  });
  io.observe(host);
  const onVis = () => setVisible(inView && document.visibilityState === 'visible');
  document.addEventListener('visibilitychange', onVis);
  let lost = false;
  function onLost(e) {
    e.preventDefault();
    lost = true;
  }
  function onRestored() {
    if (!lost) return;
    lost = false;
    gls = createGL(canvas); glPending = false;
    if (gls && gls.pending) { glPending = true; const poll = () => { if (disposed) return; const r = gls.poll(); if (r) { gls = r; glPending = false; if (gls) { gls.gl.enable(gls.gl.BLEND); gls.gl.blendFunc(gls.gl.ONE, gls.gl.ONE_MINUS_SRC_ALPHA); texW = 0; resize(); kick(); } else { ctx2d = canvas.getContext('2d'); } } else { setTimeout(poll, 0); } }; setTimeout(poll, 0); gls = null; return; }
    if (gls) { gls.gl.enable(gls.gl.BLEND); gls.gl.blendFunc(gls.gl.ONE, gls.gl.ONE_MINUS_SRC_ALPHA); }
    if (!gls) { ctx2d = canvas.getContext('2d'); return; }
    texW = 0;
    resize();
    kick();
  }
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);
  const fonts = document.fonts;
  const repaint = () => {
    if (disposed) return;
    texW = 0;
    resize();
    draw(performance.now() / 1000);
  };
  if (fonts && fonts.addEventListener) fonts.addEventListener('loadingdone', repaint);
  function onPointerDown(e) {
    if (seconds !== undefined || e.button > 0) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    L.mode = 'drag';
    L.dragX = e.clientX;
    L.dragY = e.clientY;
    L.downX = e.clientX;
    L.downY = e.clientY;
    L.dragP = L.P;
    L.v = 0;
    L.moved = false;
    L.lastT = performance.now() / 1000;
    kick();
  }
  function onPointerMove(e) {
    if (L.mode !== 'drag') return;
    const r = host.getBoundingClientRect();
    const unitCss = Math.min(r.width / (coarse ? 790 : 720), r.height / (coarse ? 540 : 410));
    const now = performance.now() / 1000;
    const dX = e.clientX - L.dragX, dY = e.clientY - L.dragY;
    const along = Math.cos(tiltRad) * dX - Math.sin(tiltRad) * dY;
    const P = L.dragP - along / (unitCss * 300);
    const dt = Math.max(1 / 240, now - L.lastT);
    L.v = 0.6 * L.v + 0.4 * ((P - L.P) / dt);
    L.P = P;
    L.lastT = now;
    if (Math.abs(e.clientX - L.downX) > 5 || Math.abs(e.clientY - L.downY) > 5) L.moved = true;
    draw(now);
  }
  function onPointerUp(e) {
    if (L.mode !== 'drag') return;
    const now = performance.now() / 1000;
    L.nextAuto = now + gap;
    if (!L.moved) {
      L.mode = 'rest';
      const r = host.getBoundingClientRect();
      const dx = e.clientX - r.left - r.width / 2;
      const dy = e.clientY - r.top - r.height / 2;
      const ux = Math.cos(tiltRad) * dx + Math.sin(tiltRad) * dy;
      const uy = -Math.sin(tiltRad) * dx + Math.cos(tiltRad) * dy;
      const sc = Math.min(r.width / (coarse ? 790 : 720), r.height / (coarse ? 540 : 410));
      if (Math.abs(ux) < 128 * sc && Math.abs(uy) < 160 * sc) {
        const card = list[mod(lastIndex, N)];
        if (card && card.href) { location.hash = card.href; return; }
      } else if (ux > 135 * sc) { request(lastIndex + 1); }
      else if (ux < -135 * sc) { request(lastIndex - 1); }
      return;
    }
    if (now - L.lastT > 0.08) L.v = 0;
    const target = Math.round(L.P + L.v * 0.16);
    const from = Math.round(L.dragP - DRIFT);
    L.to = target;
    L.mode = 'spring';
    L.lastT = now;
    const next = lastIndex + (target - from);
    if (next !== lastIndex) {
      const prev = lastIndex;
      lastIndex = mod(next, realCount);
      current = lastIndex;
      triggerSpin(prev);
    }
    kick();
  }
  function onKeyDown(e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    request(lastIndex + (e.key === 'ArrowRight' ? 1 : -1));
  }
  host.tabIndex = 0;
  host.setAttribute('role', 'region');
  host.setAttribute('aria-roledescription', 'carousel');
  host.setAttribute('aria-label', opt.ariaLabel || 'Stat cards');
  host.addEventListener('pointerdown', onPointerDown);
  host.addEventListener('pointermove', onPointerMove);
  host.addEventListener('pointermove', (e) => { if (L.mode === 'drag') { host.style.cursor = 'grabbing'; return; } const r = host.getBoundingClientRect(); const dx = e.clientX - r.left - r.width / 2; const dy = e.clientY - r.top - r.height / 2; const ux = Math.cos(tiltRad) * dx + Math.sin(tiltRad) * dy; const uy = -Math.sin(tiltRad) * dx + Math.cos(tiltRad) * dy; const sc = Math.min(r.width / (coarse ? 790 : 720), r.height / (coarse ? 540 : 410)); host.style.cursor = (Math.abs(ux) < 128 * sc && Math.abs(uy) < 160 * sc) ? 'pointer' : 'grab'; });
  host.addEventListener('pointerup', onPointerUp);
  host.addEventListener('pointercancel', onPointerUp);
  host.addEventListener('keydown', onKeyDown);
  Object.assign(host.style, { position: 'relative', width: '100%', height: '100%', overflow: 'hidden', background, touchAction: 'pan-y', userSelect: 'none', cursor: 'grab', outline: 'none' });
  Object.assign(canvas.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', display: 'block' });
  const sr = document.createElement('div');
  sr.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)';
  sr.setAttribute('aria-live', 'polite');
  host.appendChild(sr);
  function announce() {
    const front = list[mod(current, N)];
    sr.textContent = front ? `${front.title.replace(/\n/g, ' ')}: ${front.value}${front.unit || ''}. ${front.footer || ''}` : '';
  }
  draw(t0);
  kick();
  announce();
  const iv = setInterval(announce, 1200);
  return () => {
    disposed = true;
    clearInterval(iv);
    if (raf) cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    document.removeEventListener('visibilitychange', onVis);
    canvas.removeEventListener('webglcontextlost', onLost);
    canvas.removeEventListener('webglcontextrestored', onRestored);
    if (fonts && fonts.removeEventListener) fonts.removeEventListener('loadingdone', repaint);
    host.removeEventListener('pointerdown', onPointerDown);
    host.removeEventListener('pointermove', onPointerMove);
    host.removeEventListener('pointerup', onPointerUp);
    host.removeEventListener('pointercancel', onPointerUp);
    host.removeEventListener('keydown', onKeyDown);
    _paintGen++;
    if (gls && !gls.pending) {
      gls.gl.deleteTexture(gls.tex);
      gls.gl.deleteProgram(gls.prog);
    }
    canvas.remove();
  };
}

// ---------- Testimonials: 3D coverflow, live from the admin store ----------
const TST_SECTION = items => {
  const has = items.length > 0;
  return `<section id="testimonialCoverflow" aria-roledescription="carousel" aria-label="What people say" class="sl-cf-section${has ? '' : ' is-empty'}">
    <div class="sl-cf-glow" id="slCfGlow" aria-hidden="true"></div>
    <div class="sl-cf-header">
      <div><p class="sl-cf-kicker">Verified buyers · Accra</p><h2 class="sl-cf-title">What people say</h2></div>
      <div class="sl-cf-controls">
        ${has && items.length > 1 ? `<button type="button" id="slCfAutoToggle" class="sl-cf-btn" aria-label="Pause auto-slide" title="Pause auto-slide">❚❚</button><button type="button" id="slCfPrev" class="sl-cf-btn" aria-label="Previous testimonial">‹</button><button type="button" id="slCfNext" class="sl-cf-btn" aria-label="Next testimonial">›</button>` : ''}
      </div>
    </div>
    ${has ? `<div id="slCfStage" tabindex="0" role="group" aria-label="Use left and right arrow keys, or drag to browse testimonials" class="sl-cf-stage"><ul id="slCfTrack" class="sl-cf-track" aria-live="polite"></ul></div>
    <div class="sl-cf-footer"><div class="sl-cf-progress-track"><div id="slCfProgressFill" class="sl-cf-progress-fill"></div></div><div id="slCfDots" class="sl-cf-dots" role="tablist" aria-label="Testimonial pagination"></div><span id="slCfCounter" class="sl-cf-counter">01 / 01</span></div>`
      : `<div class="sl-cf-empty"><p>No testimonials yet.</p><p class="sl-cf-empty-sub">Be the first: share how your stickers turned out.</p><a class="sl-cf-cta" href="/testimony">Write a review →</a></div>`}
    ${has ? `<div class="sl-cf-cta-row"><a class="sl-cf-cta ghost" href="/testimony">Write a review →</a></div>` : ''}
  </section>`;
};

function mountTstHome(){
  const host = document.getElementById('tst-home'); if (!host) return;
  host.innerHTML = TST_SECTION([]);                                  // empty state first: no flash of fake cards
  fetch('/api/testimony/?a=public', { cache: 'no-store' })
    .then(r => r.ok ? r.json() : { testimonials: [] })
    .then(j => {
      const items = (j && j.testimonials) || [];
      if (!document.body.contains(host)) return;
      if (!items.length) { host.innerHTML = TST_SECTION([]); return; }
      host.innerHTML = TST_SECTION(items);
      wireTstCoverflow(items);
    })
    .catch(() => { if (document.body.contains(host)) host.innerHTML = TST_SECTION([]); });
}

function wireTstCoverflow(items){
  const MAX_DOTS = 5, AUTO_MS = 3800;
  const sec = document.getElementById('testimonialCoverflow'), stage = document.getElementById('slCfStage');
  const track = document.getElementById('slCfTrack'), glow = document.getElementById('slCfGlow');
  const fill = document.getElementById('slCfProgressFill'), dotsWrap = document.getElementById('slCfDots');
  const counter = document.getElementById('slCfCounter'), prevBtn = document.getElementById('slCfPrev');
  const nextBtn = document.getElementById('slCfNext'), autoBtn = document.getElementById('slCfAutoToggle');
  if (!sec || !stage || !track) return;

  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const pad = x => String(x).padStart(2, '0');
  let active = 0, pos = 0, target = 0, vel = 0, cardW = 340, autoPlay = true, paused = false, timer = null, drag = null;
  const cards = [];
  const maxIdx = () => Math.max(0, items.length - 1);

  items.forEach((it, i) => {
    const li = document.createElement('li');
    li.className = 'sl-cf-card'; li.setAttribute('aria-roledescription', 'slide'); li.setAttribute('aria-label', (i + 1) + ' of ' + items.length);
    const initials = esc((it.initials || (it.name || 'SL')).slice(0, 2).toUpperCase());
    const av = it.avatarUrl
      ? '\u003cimg src="' + esc(it.avatarUrl) + '" alt="" loading="lazy" onerror="this.parentElement.textContent=\u0027' + initials + '\u0027"\u003e'
      : initials;
    li.innerHTML = '<figure class="sl-cf-figure"><div class="sl-cf-orb" data-px="3" aria-hidden="true"></div>'
      + '<div class="sl-cf-quote-mark" data-px="2" aria-hidden="true">“</div>'
      + '<blockquote class="sl-cf-quote" data-px="1">' + esc(it.quote || '') + '</blockquote>'
      + '<figcaption class="sl-cf-caption"><span class="sl-cf-avatar" data-px="3">' + av + '</span>'
      + '<span class="sl-cf-who"><span class="sl-cf-name">' + esc(it.name || 'Skin Lab customer') + '</span>'
      + '<span class="sl-cf-role">' + esc([it.role, it.when].filter(Boolean).join(' · ') || 'Verified buyer') + '</span></span>'
      + (it.company || it.place ? '<span class="sl-cf-company">' + esc(it.company || it.place) + '</span>' : '') + '</figcaption></figure>';
    li.addEventListener('click', () => { if (!drag && i !== active) goTo(i); });
    track.appendChild(li); cards.push(li);
  });

  const measure = () => { cardW = clamp(stage.offsetWidth - 40, 240, 380); cards.forEach(el => { el.style.width = cardW + 'px'; el.style.marginLeft = (-cardW / 2) + 'px'; }); };
  const renderDots = () => {
    if (!dotsWrap) return;
    dotsWrap.innerHTML = '';
    const n = items.length, count = Math.min(n, MAX_DOTS);
    let start = Math.max(0, active - Math.floor(MAX_DOTS / 2));
    if (start + count > n) start = Math.max(0, n - count);
    for (let k = 0; k < count; k++) {
      const idx = start + k, on = idx === active, outL = k === 0 && start > 0, outR = k === count - 1 && start + count < n;
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'sl-cf-dot' + (on ? ' is-active' : '');
      b.setAttribute('aria-label', 'Show testimonial ' + (idx + 1) + ' of ' + n); b.setAttribute('aria-current', on ? 'true' : 'false');
      b.style.width = on ? '18px' : '6px';
      b.style.transform = (outL || outR) ? 'scale(0.68)' : 'scale(1)';
      b.style.opacity = (outL || outR) ? '0.55' : '';
      b.addEventListener('click', () => goTo(idx));
      dotsWrap.appendChild(b);
    }
  };
  const updateUI = () => {
    if (counter) counter.textContent = pad(items.length ? active + 1 : 0) + ' / ' + pad(items.length);
    if (prevBtn) prevBtn.disabled = active <= 0;
    if (nextBtn) nextBtn.disabled = active >= items.length - 1;
    renderDots();
  };
  const goTo = idx => { active = clamp(idx, 0, maxIdx()); target = active; updateUI(); };
  const scheduleAuto = () => {
    clearInterval(timer);
    if (!autoPlay || paused || items.length <= 1) return;
    timer = setInterval(() => { if (document.hidden) return; goTo(active + 1 >= items.length ? 0 : active + 1); }, AUTO_MS);
  };

  let running = true;
  const tick = () => {
    if (running === false) return;
    if (document.hidden) { requestAnimationFrame(tick); return; }
    if (!drag) {
      vel = (vel + (-0.14 * (pos - target))) * 0.78; pos += vel;
      if (Math.abs(pos - target) < 0.001 && Math.abs(vel) < 0.001) { pos = target; vel = 0; }
    }
    const denom = Math.max(1, items.length - 1), pct = clamp((pos / denom) * 100, 0, 100);
    if (fill) fill.style.width = pct + '%';
    if (glow) glow.style.background = 'radial-gradient(60% 60% at ' + (20 + pct * 0.6) + '% 42%, rgba(250,204,21,.14), rgba(56,189,248,.06) 45%, transparent 72%)';
    cards.forEach((el, i) => {
      const d = i - pos, ad = Math.abs(d);
      const x = Math.sign(d) * Math.min(ad, 1) * cardW * 0.62 + Math.max(0, ad - 1) * cardW * 0.3 * Math.sign(d);
      const rotY = clamp(d, -1.4, 1.4) * -38, sc = 1 - Math.min(ad, 2) * 0.12, z = -Math.min(ad, 2) * 120;
      const op = ad > 2.4 ? 0 : Math.max(0, 1 - ad * 0.38), blur = Math.min(ad, 2) * 1.6;
      el.style.transform = 'translateX(' + x + 'px) translateZ(' + z + 'px) rotateY(' + rotY + 'deg) scale(' + sc + ')';
      el.style.opacity = String(op);
      el.style.filter = blur > 0.05 ? 'blur(' + blur.toFixed(2) + 'px)' : 'none';
      el.style.zIndex = String(100 - Math.round(ad * 10));
      el.style.pointerEvents = op > 0.05 ? 'auto' : 'none';
      el.setAttribute('aria-hidden', i === active ? 'false' : 'true');
      el.querySelectorAll('[data-px]').forEach(node => { const k = +node.getAttribute('data-px'); const shift = k === 1 ? d * -26 : k === 2 ? d * -12 : d * 18; node.style.transform = 'translateX(' + shift.toFixed(1) + 'px)'; });
    });
    requestAnimationFrame(tick);
  };

  stage.addEventListener('pointerdown', e => { paused = true; scheduleAuto(); try { stage.setPointerCapture(e.pointerId); } catch (x) {} drag = { x: e.clientX, p: pos, t: performance.now(), v: 0 }; vel = 0; });
  stage.addEventListener('pointermove', e => {
    if (!drag) return;
    const next = drag.p - (e.clientX - drag.x) / (cardW * 0.62), now = performance.now();
    drag.v = ((next - pos) / Math.max(1, now - drag.t)) * 1000; drag.t = now;
    pos = clamp(next, -0.4, Math.max(0, items.length - 0.6));
  });
  const endDrag = () => { if (!drag) return; const fling = drag.v * 0.12; drag = null; goTo(Math.round(pos + fling)); paused = false; scheduleAuto(); };
  stage.addEventListener('pointerup', endDrag); stage.addEventListener('pointercancel', endDrag);
  stage.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(active + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(active - 1); }
    else if (e.key === 'Home') { e.preventDefault(); goTo(0); }
    else if (e.key === 'End') { e.preventDefault(); goTo(items.length - 1); }
  });
  sec.addEventListener('mouseenter', () => { paused = true; scheduleAuto(); });
  sec.addEventListener('mouseleave', () => { paused = false; scheduleAuto(); });
  sec.addEventListener('focusin', () => { paused = true; scheduleAuto(); });
  sec.addEventListener('focusout', () => { paused = false; scheduleAuto(); });
  const vis = () => { if (document.hidden) { clearInterval(timer); } else scheduleAuto(); };
  document.addEventListener('visibilitychange', vis);
  if (prevBtn) prevBtn.onclick = () => goTo(active - 1);
  if (nextBtn) nextBtn.onclick = () => goTo(active + 1);
  if (autoBtn) autoBtn.onclick = () => { autoPlay = !autoPlay; autoBtn.textContent = autoPlay ? '❚❚' : '▶'; autoBtn.setAttribute('aria-label', autoPlay ? 'Pause auto-slide' : 'Play auto-slide'); scheduleAuto(); };
  window.addEventListener('resize', measure);

  measure(); updateUI(); scheduleAuto(); requestAnimationFrame(tick);
}

let HOME_SKIN_IDS=[],HOME_SKIN_AUTOMATIC=true;
function vHome() {
  _heavyGen++;
  if(glassCleanup){glassCleanup();glassCleanup=null;}
  if(heroStickerCleanup){heroStickerCleanup();heroStickerCleanup=null;}
  if(homeSkinWheelCleanup){homeSkinWheelCleanup();homeSkinWheelCleanup=null;}
  if(worksCleanup){try{worksCleanup()}catch(e){}worksCleanup=null;}
  const oldW=document.getElementById('worksSection');if(oldW)oldW.remove();
  const cats = D.cats.filter(c => c.packs.some(id => PK[id]));
  const chips = [['all', 'All'], ['stick', 'Stickers'], ['skins', 'Laptop skins'], ['art', 'Laptop art'], ['inspo', 'Inspo']];
  const rv=viewed(4),wheelIds=[...new Set([...TOP_PACKS,...FEED].filter(id=>PK[id]))].slice(0,10),wheelPacks=wheelIds.map(id=>PK[id]).filter(Boolean),featureIds=HOME_SKIN_AUTOMATIC?[...new Set([...HOME_SKIN_IDS,...SKINS.filter(s=>/^sk-/.test(s[0])).map(s=>s[0]),...SKINS.filter(s=>s[2]==='photo').map(s=>s[0])])].slice(0,9):HOME_SKIN_IDS.slice(0,9),featureSkins=featureIds.map(id=>SKIN[id]).filter(Boolean);
  app.innerHTML = `<nav class="ux-rail" aria-label="Quick shop navigation"><a href="#explore">Shop stickers</a><a href="#stickers">Build a pack</a><a href="/design/">Design your laptop</a><a href="#inspo">Get ideas</a><a href="#contact">Contact</a></nav><section class="warp-host" aria-label="Skin Lab">
    <div id="hero-warp-root"></div>
    <div class="hero-headline-top"><h1 class="hero-headline">Your Laptop <em>· Your Story</em></h1></div>
<div class="hero-caption">
      <span class="kente" aria-hidden="true"></span><span class="warp-eyebrow">SKIN LAB · MADE IN ACCRA</span><span class="kente" aria-hidden="true"></span>
      <p class="hero-sub">Characters you love. Teams you back. Inside jokes only your friends get. Make your laptop feel like yours.</p>
      <span class="price-pill">STICKERS FROM GH₵3</span>
    </div>
  </section>
     <div id="tst-home"></div><section class="skin-intro" aria-label="Skin Lab featured skins"><div class="skin-wheel-head"><span class="journey-k">Skin Lab · 9 featured skins</span><h2>Find your next<br><em>laptop look.</em></h2><p>Turn the wheel like a dial. The first notch opens it into a drum; tap any skin to try it on your exact laptop in 3D.</p><a class="intro-search" href="#search">Search the shop →</a></div></section>${myOrders()}${lastOrder()}
    <section class="gal" id="explore" aria-label="All products">
      <div id="fbar-s" aria-hidden="true"></div><div class="fbar" id="fbar"><label class="fsearch"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><span class="sr">Search the shop</span>
        <input id="g-q" type="search" enterkeyhint="search" autocomplete="off" placeholder="Search anything… e.g. a skin for my MacBook, I’m a tech guy"><button type="button" class="fx" id="g-x" hidden aria-label="Clear search">×</button></label>
        <div class="chips" id="g-chips" role="tablist" aria-label="Categories">${chips.map(([k, n]) => `<button type="button" role="tab" data-f="${esc(k)}" class="${k === 'all' ? 'on' : ''}" aria-selected="${k === 'all'}">${esc(n)}</button>`).join('')}</div><div class="chips" id="g-subs" role="tablist" aria-label="Sub categories" hidden></div></div>
      <div class="gal-c"><span class="lbl" id="g-count"></span></div>
      <div class="pgrid" id="g-grid"></div><div id="g-end" aria-hidden="true"></div>
    </section>
    ${shopRow('s-seen', 'Recently Viewed', 'Pick up where you left off.', rv, '')}
    ${INS.length ? `<section class="srow" id="s-custom"><div class="srow-h"><div><h2>Custom Creations</h2><p>Real laptops we dressed. Tap one to get the look.</p></div><a class="srow-all" href="#inspo">View all</a></div>
      <div class="pgrid">${INS.slice(0, 4).map(x => `<article class="pc"><a class="pc-img ph" href="#inspo"><img src="inspo/sm/${x.id}.${IX}" alt="Custom laptop by Skin Lab" loading="lazy"></a>
        <div class="pc-meta"><span class="pc-cat">Custom</span><span class="pc-name">${esc(x.alt || 'Custom laptop')}</span><div class="pc-row"><span class="pc-price">from ${CUR}15</span><span class="pc-note">Made to order</span></div></div>
        <div class="pc-act"><a class="pc-btn pc-design" href="/design/?upload=1">Design on my laptop</a><button type="button" class="pc-btn pc-add" data-idea="1">Get this look</button></div></article>`).join('')}</div></section>` : ''}
    <section class="own"><div class="own-c"><span class="lbl">Custom skins</span><h2>Have Your Own Design?</h2>
      <p>Upload your artwork, picture, logo or idea and turn it into your own laptop skin.</p>
      <a class="b3 b3-k" href="/design/?upload=1">Create Your Own Skin</a></div>
      <div class="own-art" aria-hidden="true"><span class="lid lid0"><img src="skins/ph-gojo-s.${IX}" alt="" loading="lazy"><i class="cam"></i></span></div></section>
    ${reviewsBlock()}${footer}`;
  try{
    const _getAdminSkins=()=>WHEEL.map(([id,title,cat])=>({id,title,category:cat,image:(SKIN[id]&&SKIN[id][5])||('skins/'+id+'-s.'+IX),slug:id}));
    const _w=initWorksWheelSection({getAdminSkins:_getAdminSkins,onOpenSkin3D:it=>{if(it&&it.slug)location.href='/design/?skin='+encodeURIComponent(it.slug);},onBrowseAll:()=>{setF('skins');const t=document.getElementById('explore');if(t)t.scrollIntoView({behavior:'smooth'});},setGlassTilesPalette:p=>{if(window.__TilePalette)window.__TilePalette(p);},mountAfterEl:app.querySelector('.skin-intro')||app,});
    worksCleanup=_w&&_w.dispose;
  }catch(e){console.error('works',e);}
  // testimonials: live from the admin store (/api/testimony ?a=public). If there are no approved
  // stories yet, the section renders the empty state with the review button (no fake entries).
  mountTstHome();
    const MAINS = ['all', 'stick', 'skins', 'art'];
  const SUBS = {
    stick: [['packs', 'Sticker packs'], ['singles', 'Single stickers'], ...cats.filter(c => c.packs.some(id => PK[id])).map(c => [c.id, c.name])],
    skins: [['skins', 'All skins'], ...skinThemes().map(([k, n]) => ['skin:' + k, n])],
    art: []
  };
  const drawSubs = main => { const sub = $('#g-subs'); if (!sub) return; const list = SUBS[main] || []; sub.hidden = !list.length; sub.innerHTML = list.map(([k, n]) => `<button type="button" role="tab" data-f="${esc(k)}" class="${k === SHOPF ? 'on' : ''}" aria-selected="${k === SHOPF}">${esc(n)}</button>`).join(''); };
  const setF = f => { SHOPF = f; const main = MAINS.includes(f) ? f : (f === 'packs' || f === 'singles' || CAT[f] ? 'stick' : (f.startsWith('skin:') ? 'skins' : 'all')); app.querySelectorAll('#g-chips [data-f]').forEach(b => { const on = b.dataset.f === main; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); if (on) b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }); drawSubs(main); app.querySelectorAll('#g-subs [data-f]').forEach(b => { const on = b.dataset.f === f; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); }); shopGrid(); };
  $('#g-chips').onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; if (b.dataset.f === 'inspo') { location.hash = '#inspo'; return; } setF(b.dataset.f); const t = $('#explore').getBoundingClientRect().top; if (t < 0) $('#explore').scrollIntoView(); };
  $('#g-subs').onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; setF(b.dataset.f); };
  let qt = 0; $('#g-q').oninput = e => { clearTimeout(qt); qt = setTimeout(() => { SHOPQ = e.target.value.trim(); $('#g-x').hidden = !SHOPQ; shopGrid(); }, 120); };
  $('#g-q').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
  $('#g-x').onclick = () => { $('#g-q').value = ''; SHOPQ = ''; $('#g-x').hidden = true; shopGrid(); $('#g-q').focus(); };
  { const _gen=_heavyGen; const _heavy=()=>{ if(_gen!==_heavyGen) return; try{ glassCleanup=initGlassHero(document.querySelector('#glass-backdrop-canvas')); }catch(e){} if(_gen!==_heavyGen) return; const HERO_CARDS=heroCategoryCards(); try{heroStickerCleanup=mountGlassyCoverflow($('#hero-warp-root'),{cards:HERO_CARDS});}catch(e){console.error('coverflow',e);} }; (window.requestIdleCallback||function(cb){setTimeout(cb,1);})(_heavy,{timeout:1500}); }
  app.querySelectorAll('.skin-cosmos-actions [data-f]').forEach(b=>b.onclick=e=>{e.preventDefault();setF(b.dataset.f);$('#explore').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});});
  try{homeSkinWheelCleanup=wireHomeSkinWheel();}catch(e){console.error('wheel',e);}
  app.querySelectorAll('.srow-all[data-f]').forEach(b => b.onclick = () => { setF(b.dataset.f); $('#explore').scrollIntoView({ behavior: 'smooth' }); });
  app.onclick = null;
  if ('IntersectionObserver' in window) { const io = new IntersectionObserver(([e]) => $('#fbar') && $('#fbar').classList.toggle('stuck', !e.isIntersecting && e.boundingClientRect.top < 0)); io.observe($('#fbar-s')); }   // pinned: categories slide in one row
  shopGrid();
  if ($('#again')) $('#again').onclick = reorder;
}
function vCats() { vHome(); }
function vCat(c) {
  app.innerHTML = `<section class="sec" style="padding-top:14px">
    <div class="crumb"><a href="#">Categories</a> / <span>${esc(c.name)}</span></div>
    <div class="sech"><div><h2>${esc(c.name)} <em>packs</em></h2><p class="sub">Tap a pack to see every sticker on it.</p></div></div>
    <div class="packs">${c.packs.map(id => { const p = PK[id];
      return `<div class="pack"><a href="#${p.id}" class="pv" style="--tb:${p.bg}">${p.new ? '<span class="newb">New</span>' : ''}${POP.has(p.id) ? '<span class="newb bs">Best seller</span>' : ''}${heart(p.id, p.nice)}<img src="${sh(p.id, 'sheets-sm')}" alt="${esc(p.nice)} sticker sheet" width="${Math.round(p.sw * .44)}" height="${Math.round(p.sh * .44)}" loading="lazy" decoding="async"></a>
        <div class="meta"><a href="#${p.id}"><b>${esc(p.nice)}</b><span>${p.a5 ? `A5 ${p.a5.length} · A4 ${p.items.length} stickers` : p.size === 'XL' ? 'XL · about 18 cm · lid centrepiece' : `${p.items.length} stickers · A3 pick & mix`}</span></a><span class="price">${p.a5 ? `from ${CUR}${p.p5}` : `${CUR}${p.price}`}</span></div>
        <div class="pbtns"><a class="btn y" href="#${p.id}">${waIcon}Order</a><a class="btn o" href="#${p.id}">See stickers</a></div></div>`; }).join('')}</div>
    <a class="xcard" href="#inspo" style="margin-top:16px"><span><b>Looking for ideas?</b><small>Browse sticker inspiration, then we'll make the one you like.</small></span></a>
  </section>${footer}`;
}
function vPack(p) {
  seen(p.id);
  const c = CAT[p.cat], lt = light(p.bg);
  app.innerHTML = `<section class="sec" style="padding-top:14px">
    <div class="crumb"><a href="#">Categories</a> / <a href="#${c.id}">${esc(c.name)}</a></div>
    ${c.packs.length > 1 ? `<div class="hs" style="margin:2px 0 12px">${c.packs.map(id => `<a class="chip ${id === p.id ? 'on' : ''}" href="#${id}">${esc(PK[id].nice)}</a>`).join('')}</div>` : ''}
    <div class="phero">
      <button type="button" class="sheetimg" id="zoom" style="--tb:${p.bg}" aria-label="See the ${esc(p.nice)} sheet bigger"><img id="sheetim" src="${sh(p.id, 'sheets')}" alt="${esc(p.nice)} sticker sheet" width="${p.sw}" height="${p.sh}" fetchpriority="high" decoding="async"><span class="zm">Tap to zoom</span></button>
      <div class="pinfo">
        <span class="lbl">${p.new ? 'New · ' : ''}${esc(c.name)}</span>
        <div class="tt"><h2>${esc(p.nice)}</h2>${heart(p.id, p.nice)}</div>
        <p class="sub">${esc(p.tag)}. Die-cut vinyl with a thin outline. Peel them one by one for your laptop, phone and keyboard.</p>
        ${p.a5 ? `<div class="sizes" id="sizes" role="radiogroup" aria-label="Sheet size">
          <button type="button" role="radio" data-sz="5"><b>A5</b><span>Small sheet</span><span>${p.a5.length} stickers</span><em>${CUR}${p.p5}</em></button>
          <button type="button" role="radio" data-sz="4"><b>A4</b><span>Big sheet</span><span>${p.items.length} stickers</span><em>${CUR}${p.price}</em></button></div>`
        : p.size === 'XL' ? `<div class="sizes one"><div class="on"><b>XL</b><span>One big sticker, about 18 cm</span><span>for the middle of your lid</span><em>${CUR}${p.price}</em></div></div>`
        : `<div class="sizes one"><div class="on"><b>A3</b><span>Pick &amp; mix sheet</span><span>${p.items.length} stickers</span><em>${CUR}${p.price}</em></div></div>`}
        <button class="btn wa" type="button" id="orderpack"><span id="op-t">Order</span></button>
        <button class="btn o" type="button" data-packbtn="${p.id}" id="addpack"></button>
        <a class="btn o" href="/design/?pack=${encodeURIComponent(p.id)}">Design on my laptop</a>
      </div>
    </div>
    <div class="sech" style="margin-top:26px"><div><h2 style="font-size:clamp(32px,8vw,48px)">What's <em>inside</em></h2><p class="sub">Only want a few? Tap the ones you like (${CUR}${PRICE} each), then <b>Checkout</b>. Hold one to see it bigger.</p></div></div>
    <div class="grid ${lt ? 'lt-grid' : ''}" id="grid" style="background:${p.bg}"></div>
    ${reviewsBlock(p.id)}
    ${alsoLike('You might also like', related(p))}
  </section>${footer}`;
  const g = $('#grid'), cols = getComputedStyle(g).gridTemplateColumns.split(' ').length, cell = (g.clientWidth - 20 - (cols - 1) * 8) / cols;
  g.innerHTML = p.items.map(it => `<button type="button" class="tile" data-c="${it[0]}" aria-label="Pick sticker ${it[0]} as a single">${spr(p, it, cell * .8)}<span class="code">${it[0]}</span><span class="chk">✓</span></button>`).join('');
  let lp = null, held = false, sx = 0, sy = 0;
  g.addEventListener('pointerdown', e => { const t = e.target.closest('.tile'); if (!t) return; held = false; sx = e.clientX; sy = e.clientY; lp = setTimeout(() => { held = true; buzz(); peek(t.dataset.c); }, 450); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => g.addEventListener(ev, () => clearTimeout(lp)));
  g.addEventListener('pointermove', e => { if (Math.hypot(e.clientX - sx, e.clientY - sy) > 8) clearTimeout(lp); }, { passive: true });
  g.addEventListener('contextmenu', e => { if (e.target.closest('.tile')) e.preventDefault(); });
  g.onclick = e => { const t = e.target.closest('.tile'); if (t && !held) { const was = !!cart[t.dataset.c]; toggle(t.dataset.c); if (!was && nSingles() === 1) toast(`Picked as a single, ${CUR}${PRICE}`); } held = false; };
  // size: A5 small or A4 big (remembered per visit); the A3 pick & mix comes in one size
  let key = p.a5 ? (store.get('sl-size', '4') === '5' ? p.id + '~5' : p.id) : p.id;
  const showSize = () => { const o = pkOf(key); $('#addpack').dataset.packbtn = key; updBar();
    document.querySelectorAll('#sizes [data-sz]').forEach(b => { const on = (b.dataset.sz === '5') === o.a5; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    const im = $('#sheetim'); im.src = `${sh(o.img, 'sheets')}`; im.width = o.a5 ? p.sw5 : p.sw; im.height = o.a5 ? p.sh5 : p.sh;
    $('#op-t').textContent = `${PAY ? 'Buy now' : 'Order'} ${o.size} · ${CUR}${o.price}`;
    const in5 = new Set(p.a5 || []); g.querySelectorAll('.tile').forEach(t => t.classList.toggle('dim', o.a5 && !in5.has(t.dataset.c))); };
  if ($('#sizes')) $('#sizes').onclick = e => { const b = e.target.closest('[data-sz]'); if (!b) return; key = b.dataset.sz === '5' ? p.id + '~5' : p.id; store.set('sl-size', b.dataset.sz); buzz(); showSize(); };
  $('#addpack').onclick = () => { setPack(key, (packs[key] || 0) + 1); buzz(); toast(`${pkOf(key).label} added. Tap Order now when you're ready.`); };
  $('#orderpack').onclick = () => buyNow(key);
  $('#toinspo') && ($('#toinspo').onclick = openInspo);
  $('#zoom').onclick = () => { $('#lb-img').src = `${sh(pkOf(key).img, 'sheets')}`; $('#lb').hidden = false; };
  showSize();
}
// order pages. Owner phone: full order. Anyone else (the customer included): a notice.
function orderBody(pk, items, o, ref, open = false) {
  const tot = pk.reduce((a, [k, q]) => a + q * pkOf(k).price, 0) + items.reduce((a, [, q]) => a + q * PRICE, 0), n = items.reduce((a, [, q]) => a + q, 0);
  const when = o && o.t ? new Date(o.t).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
  app.innerHTML = `<section class="sec ord">
    <div class="kick-row"><span>${ref ? `Order ${ref}` : 'Order'}</span><span>${when}</span></div>
    <h1 class="h1">${o && o.n ? esc(o.n) : 'Sticker order'}</h1>
    ${o && (o.l || o.m) ? `<dl class="who">${o.l ? `<div><dt>Location</dt><dd>${esc(o.l)}</dd></div>` : ''}${o.m ? `<div><dt>Note</dt><dd>${esc(o.m)}</dd></div>` : ''}</dl>` : ''}
    ${pk.length ? `<div class="lbl" style="margin-top:22px">Sticker sheets</div><div class="orows">${pk.map(([k, q]) => `<a class="orow" href="#${pkOf(k).id}"><span class="th" style="background:${pkOf(k).p.bg}"><img src="${sh(pkOf(k).img, 'sheets-sm')}" alt="" loading="lazy"></span><span class="nm"><b>${esc(pkOf(k).p.nice)}</b><small>${SZ[pkOf(k).size]} · ${pkOf(k).n} stickers · ${CUR}${pkOf(k).price}</small></span><span class="q">×${q}</span><span class="pr">${CUR}${q * pkOf(k).price}</span></a>`).join('')}</div>` : ''}
    ${items.length ? `<div class="lbl" style="margin-top:22px">Single stickers · ${n} × ${CUR}${PRICE} = ${CUR}${n * PRICE}</div><div class="oview" id="ov"></div>` : ''}
    ${o && o.d ? `<div class="lbl" style="margin-top:22px">Laptop design</div><p style="margin:8px 0">${esc(dsgLine(dsgUnpack(o.d)))}</p><div class="odsg" id="o-dsg"></div>` : ''}
    <div class="otot"><span>Total</span><b>${CUR}${tot}</b></div>
    ${o && o.d && dsgUnpack(o.d).v === 3 ? `<div class="small" style="margin-top:6px">${dsgSkinN(o.d) ? 'Skin price is sent on WhatsApp. ' : ''}</div>` : ''}
    ${open ? (isOwner() ? `<div class="ostat"><b>Customer order</b><span>You are viewing this as Skin Lab.</span></div><div class="ctas" style="margin-top:16px"><button class="btn y" type="button" id="o-copy">Copy order</button><a class="btn o" href="#">Back to the shop</a></div>`
      : `<div class="ostat"><b>Sent to Skin Lab</b><span>We'll confirm the total and delivery with you on WhatsApp.</span></div>
      <div class="ctas" style="margin-top:16px"><a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/${WA}?text=${encodeURIComponent(`Hello Skin Lab, about my order ${ref}`)}">${waIcon}Chat about this order</a><button class="btn o" type="button" id="o-again">Order the same again</button></div>`)
      : `<div class="ctas" style="margin-top:16px"><button class="btn y" type="button" id="o-copy">Copy order</button><a class="btn o" href="#">Back to the shop</a></div>`}
    <p class="small" style="margin-top:14px">${open ? 'Only people you share this link with can see this order.' : 'Only this phone can open Skin Lab order links.'}</p></section>${footer}`;
  const g = $('#ov');
  if (g) { const cols = getComputedStyle(g).gridTemplateColumns.split(' ').length, cell = (g.clientWidth - 20 - (cols - 1) * 8) / cols;
    g.innerHTML = items.map(([c, q]) => `<div class="tile" style="background:${CODE[c].p.bg}">${spr(CODE[c].p, CODE[c].it, cell * .8)}<span class="code">${c}</span><span class="chk">${q > 1 ? q : '✓'}</span></div>`).join(''); }
  const sv = who; who = { name: o && o.n || '', loc: o && o.l || '', note: o && o.m || '' };
  const od = o && o.d ? dsgUnpack(o.d) : null;
  const t = orderText(pk, items, null, od) + (ref ? `\n\nOrder ${ref}` : ''); who = sv;
  if (od && od.v !== 3) designPicture(od, 300).then(c => { const el = $('#o-dsg'); if (el) { el.innerHTML = ''; el.appendChild(c); } });
  if ($('#o-copy')) $('#o-copy').onclick = () => copy(t);
  if ($('#o-again')) $('#o-again').onclick = () => { pk.forEach(([k, q]) => packs[k] = q); items.forEach(([c, q]) => cart[c] = q); if (Array.isArray(o.designs)) { const restored=o.designs.map((x,i)=>({id:x.cartId||`again-${Date.now()}-${i}`,q:Math.max(1,+x.q||1),d:x.raw?{...dsgUnpack(x.raw),laptop:x.laptop,name:x.laptop||x.packName,packName:x.packName,li:x.li,scr:x.scr,col:x.col,skinSize:x.skinSize,layout:x.layout||[],sheetSizes:x.sheetSizes||[],sheets:x.sheets||[],sheet:x.sheet,mock:x.mock,thumb:x.mock}:x}));store.set('sl-designs',restored); store.set('sl-dsg', restored[0]?.d||null); } else if (od && od.v === 3) store.set('sl-dsg', od); saveCart(); updBar(); location.hash = 'cart'; };
  const dl = $('#o-dsg'); if (dl && od && od.v === 3) dl.innerHTML = `<a class="btn o" href="/design/#d-${b64u.enc(new TextEncoder().encode(JSON.stringify(o.d)))}">See the laptop design</a>`;
}
const dsgSkinN = d => Object.values((d && d.k) || {}).filter(Boolean).length;
async function vView(s) {
  app.innerHTML = `<section class="sec notice"><div class="kick-row"><span>Order</span><span>Opening…</span></div></section>`;
  const ref = await orderRef(s).catch(() => '');
  try { const o = await unpackOrder(s);
    orderBody((o.p || []).map(([i, q]) => [pkFromLink(i), q]).filter(([k]) => pkOf(k)), (o.s || []).filter(([c]) => CODE[c]), o, ref, true); }
  catch (e) { app.innerHTML = `<section class="sec notice"><div class="kick-row"><span>Order ${ref}</span><span>Error</span></div><h1 class="h1">This link is <em>incomplete.</em></h1><p class="sub">Part of it was probably cut off when it was copied. Tap the full link in the WhatsApp chat, or read the order in the message.</p><div class="ctas" style="margin-top:20px"><a class="btn o" href="#">Back to the shop</a></div></section>${footer}`; }
}
// links from the old private format: the full order is always written out in the WhatsApp message itself
function vOldLink(ref) {
  app.innerHTML = `<section class="sec notice">
    <div class="kick-row"><span>${ref ? `Order ${ref}` : 'Order'}</span><span>Skin Lab</span></div>
    <h1 class="h1">This order is in <em>the chat.</em></h1>
    <p class="sub">This link was made by an older version of the shop, so it can't show the order here. Every item, the prices and the total are written out in the WhatsApp message above the link.</p>
    <p class="small">New orders get a link that shows the full order to you and to Skin Lab.</p>
    <div class="ctas" style="margin-top:20px"><a class="btn wa" href="https://wa.me/${WA}" target="_blank" rel="noopener">${waIcon}Open the chat</a><a class="btn o" href="#">Back to the shop</a></div>
  </section>${footer}`;
}
function vNotice(ref) {
  app.innerHTML = `<section class="sec notice">
    <div class="kick-row"><span>${ref ? `Order ${ref}` : 'Your order'}</span><span>Skin Lab</span></div>
    <h1 class="h1">We're viewing <em>your order.</em></h1>
    <p class="sub">It reached us on WhatsApp and we're going through it now. We'll reply in the chat to confirm the total and delivery.</p>
    <p class="small">This link is private, so only Skin Lab can open the order details.</p>
    <div class="ctas" style="margin-top:20px"><a class="btn y" href="#">Back to the shop</a><a class="btn o" href="https://wa.me/${WA}" target="_blank" rel="noopener">${waIcon}Open the chat</a></div>
  </section>${footer}`;
}
async function vSealed(s) {
  app.innerHTML = `<section class="sec notice"><div class="kick-row"><span>Order</span><span>Opening…</span></div></section>`;
  const ref = await orderRef(s).catch(() => '');
  if (!isOwner()) return vOldLink(ref);
  try { const o = await openSealed(s);
    orderBody((o.p || []).map(([i, q]) => [pkFromLink(i), q]).filter(([k]) => pkOf(k)), (o.s || []).filter(([c]) => CODE[c]), o, ref); }
  catch (e) { vOldLink(ref); }
}
function vOrder(r) {
  if (!isOwner()) return vNotice('');
  const pk = [], items = [];
  r.slice(6).split('-').forEach(t => { let m = t.match(/^K(\d+)(?:x(\d+))?$/); if (m && pkOf(pkFromLink(+m[1]))) { pk.push([pkFromLink(+m[1]), +(m[2] || 1)]); return; }
    m = t.match(/^([A-Z]{3})(\d{3})(?:x(\d+))?$/); if (m && CODE[`${m[1]}-${m[2]}`]) items.push([`${m[1]}-${m[2]}`, +(m[3] || 1)]); });
  orderBody(pk, items, null, '');
}
async function vUnlock(d) {
  history.replaceState(null, '', location.pathname + '#unlocked');
  let ok = false; try { await crypto.subtle.importKey('jwk', ownerJwk(d), ECDH, false, ['deriveBits']); ok = true; } catch (e) {}
  if (ok) store.set('sl-owner', d);
  app.innerHTML = `<section class="sec notice"><div class="kick-row"><span>Skin Lab · owner</span><span>${ok ? 'Unlocked' : 'Failed'}</span></div>
    <h1 class="h1">${ok ? 'This phone can now <em>open orders.</em>' : 'That key <em>did not work.</em>'}</h1>
    <p class="sub">${ok ? 'Tap any order link a customer sends you and you will see their name and everything they ordered. Customers who open their own link only see a notice.' : 'Copy the full unlock link again and open it here.'}</p>
    ${ok ? `<div class="ctas" style="margin-top:20px"><a class="btn y" href="#">Go to the shop</a><button class="btn o" type="button" id="lock">Lock this phone again</button></div>` : ''}</section>${footer}`;
  if ($('#lock')) $('#lock').onclick = () => { try { localStorage.removeItem('sl-owner'); } catch (e) {} toast('Locked. Order links now show the notice here.'); location.hash = ''; };
}

// ---------- inspiration: real photos, tap one to get stickers like it ----------
const INS = window.INSPO || [];
const ITAGS = [['', 'All'], ['skins', 'Skins'], ['laptop', 'On laptops'], ['code', 'Coding'], ['pop', 'Anime & pop'], ['custom', 'Custom']];
const hasT = (x, k) => !k || (x.t || '').split(' ').includes(k);
let insF = '', ivList = [], ivI = 0;
function vInspo() {
  app.innerHTML = `<section class="sec" style="padding-top:18px">
    <div class="seg iseg"><a href="#inspo" class="on">Ideas</a><a href="#mine">Mine</a></div>
    <div class="ihead"><div><h1 class="h1">Skins &amp; stickers, <em>inspired.</em></h1><p class="sub">Skins and sticker setups we like. Tap one and we'll print it for you.</p></div></div>
    ${INS.length ? `<div class="hs ifil">${ITAGS.map(([k, n]) => { const c = INS.filter(x => hasT(x, k)).length;
        return c ? `<button type="button" class="chip ${k === insF ? 'on' : ''}" data-f="${k}" aria-pressed="${k === insF}">${n}<span class="ct">${c}</span></button>` : ''; }).join('')}</div>
      <div class="ins" id="ins"></div>` : `<div class="insempty">New inspiration photos are on the way.</div>`}
    <button type="button" class="xcard" id="ins-own" style="margin-top:18px"><span><b>Got your own idea?</b><small>Send us a picture, a name or a logo. From ${CUR}15.</small></span></button>
  </section>${footer}`;
  if (INS.length) {
    drawIns();
    app.querySelector('.ifil').onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; insF = b.dataset.f;
      app.querySelectorAll('.ifil .chip').forEach(c => { const on = c === b; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); }); drawIns(); };
    $('#ins').onclick = e => { const b = e.target.closest('.insp'); if (b) openIv(+b.dataset.n); };
  }
  $('#ins-own').onclick = openInspo;
}
function drawIns() {
  ivList = INS.map((x, i) => i).filter(i => hasT(INS[i], insF));
  const g = $('#ins'), nc = innerWidth >= 1000 ? 4 : innerWidth >= 700 ? 3 : 2, cols = Array.from({ length: nc }, () => ({ h: 0, html: '' }));
  ivList.forEach((i, n) => { const x = INS[i], c = cols.reduce((a, b) => b.h < a.h - .01 ? b : a); c.h += x.h / x.w + .04;
    c.html += `<button type="button" class="insp" data-n="${n}" style="background:${x.c};aspect-ratio:${x.w}/${x.h}" aria-label="${esc(x.alt)}"><img src="inspo/sm/${x.id}.${IX}" width="${x.w}" height="${x.h}" alt="${esc(x.alt)}" ${n < 4 ? '' : 'loading="lazy"'} decoding="async" onload="this.classList.add('ok')">${hasT(x, 'skins') ? (insF === 'skins' ? '' : '<span class="il">Skin</span>') : hasT(x, 'laptop') && insF !== 'laptop' ? '<span class="il">On a laptop</span>' : ''}</button>`; });
  g.innerHTML = cols.map(c => `<div class="col">${c.html}</div>`).join('');
  g.querySelectorAll('img').forEach(im => { if (im.complete && im.naturalWidth) im.classList.add('ok'); });
}
const ivSrc = x => `inspo/lg/${x.id}.${IX}`;
function openIv(n) {
  if (!ivList.length) return;
  ivI = (n + ivList.length) % ivList.length; const x = INS[ivList[ivI]];
  $('#iv-img').src = ivSrc(x); $('#iv-img').alt = x.alt; $('#iv-cap').textContent = x.alt;
  $('#iv-n').textContent = `${ivI + 1} / ${ivList.length}`; $('#iv').hidden = false;
  const sv = $('#iv-sv'), k = 'in:' + x.id; sv.dataset.save = k; sv.classList.toggle('on', isSaved(k)); sv.setAttribute('aria-pressed', isSaved(k));
  $('#iv-sh').onclick = async () => { const u = `${location.origin}/#inspo`, t = `${x.alt}: sticker idea from Skin Lab`; try { if (navigator.share) await navigator.share({ title: t, text: t, url: u }); else location.href = `https://wa.me/?text=${encodeURIComponent(t + ' ' + u)}`; } catch (e) {} };
  [1, -1].forEach(d => { const y = INS[ivList[(ivI + d + ivList.length) % ivList.length]]; new Image().src = ivSrc(y); });
}
$('#iv-x').onclick = () => $('#iv').hidden = true;
$('#iv-p').onclick = () => openIv(ivI - 1); $('#iv-n2').onclick = () => openIv(ivI + 1);
(() => { let x0 = null, y0 = 0; const w = $('#iv-w');
  w.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  w.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) openIv(ivI + (dx < 0 ? 1 : -1)); }, { passive: true });
  addEventListener('keydown', e => { if ($('#iv').hidden) return; if (e.key === 'ArrowRight') openIv(ivI + 1); else if (e.key === 'ArrowLeft') openIv(ivI - 1); else if (e.key === 'Escape') $('#iv').hidden = true; });
})();
$('#iv-go').onclick = () => { const x = INS[ivList[ivI]], no = ivList[ivI] + 1;
  const t = `Hello Skin Lab, I'd like stickers like this one (inspiration #${no}):\n${SITE.replace(/\/$/, '')}/inspo/lg/${x.id}.webp\n\nHow many: \nName: ${who.name || ''}`;
  const u = waLink(t); if (!window.open(u, '_blank', 'noopener')) location.href = u; };
$('#lb-x').onclick = () => $('#lb').hidden = true;
$('#lb').onclick = e => { if (e.target.id === 'lb') e.currentTarget.hidden = true; };

// ---------- design: pick your laptop, then dress the lid, keyboard and bottom with skins and stickers ----------
// Laptops are drawn, not photographed: real outer sizes per model, so stickers show at their true size.
const BRANDS = {
  Apple: [['MacBook Air 13″ (M1)', 13.3, 30.4, 21.2, 'mac'], ['MacBook Air 13″ (M2, M3)', 13.6, 30.4, 21.5, 'mac'], ['MacBook Air 15″', 15.3, 34.0, 23.8, 'mac'], ['MacBook Pro 13″', 13.3, 30.4, 21.2, 'mac'], ['MacBook Pro 14″', 14.2, 31.3, 22.1, 'mac'], ['MacBook Pro 16″', 16.2, 35.6, 24.8, 'mac']],
  HP: [['EliteBook 840', 14, 32.3, 21.5, 'win'], ['EliteBook 850', 15.6, 35.9, 23.4, 'win'], ['ProBook 450', 15.6, 35.9, 23.4, 'pad'], ['Pavilion 15', 15.6, 36.0, 23.4, 'pad'], ['HP 250 / 255', 15.6, 35.8, 24.2, 'pad'], ['Envy x360 13', 13.3, 30.7, 19.4, 'win'], ['Spectre x360 14', 13.5, 29.8, 22.0, 'win'], ['Victus 15', 15.6, 35.7, 25.5, 'pad']],
  Dell: [['Latitude 5420 / 5430', 14, 32.1, 21.2, 'win'], ['Latitude 7490', 14, 32.1, 21.6, 'win'], ['Latitude 5520', 15.6, 35.9, 23.6, 'pad'], ['Inspiron 15', 15.6, 35.8, 23.6, 'pad'], ['Vostro 15', 15.6, 35.8, 23.5, 'pad'], ['XPS 13', 13.4, 29.6, 19.9, 'win'], ['XPS 15', 15.6, 34.4, 23.0, 'win'], ['G15 gaming', 15.6, 35.7, 27.2, 'pad']],
  Lenovo: [['ThinkPad T14', 14, 32.9, 22.7, 'win'], ['ThinkPad T480 / T490', 14, 33.6, 23.2, 'win'], ['ThinkPad X1 Carbon', 14, 31.5, 22.2, 'win'], ['ThinkPad E15', 15.6, 36.5, 24.0, 'pad'], ['IdeaPad 3 15', 15.6, 35.9, 23.6, 'pad'], ['IdeaPad Slim 5 14', 14, 32.1, 21.1, 'win'], ['Yoga 7 14', 14, 31.9, 21.2, 'win'], ['Legion 5', 15.6, 36.3, 26.0, 'pad']],
  Acer: [['Aspire 3 15', 15.6, 36.3, 24.1, 'pad'], ['Aspire 5 15', 15.6, 36.3, 23.8, 'pad'], ['Aspire 5 14', 14, 32.8, 22.3, 'win'], ['Swift 3 14', 14, 32.3, 21.2, 'win'], ['Nitro 5', 15.6, 36.3, 25.5, 'pad'], ['Predator Helios 300', 15.6, 36.3, 25.5, 'pad']],
  Asus: [['VivoBook 15', 15.6, 36.0, 23.5, 'pad'], ['VivoBook 14', 14, 32.5, 21.6, 'win'], ['ZenBook 14', 14, 31.9, 20.8, 'win'], ['TUF Gaming F15', 15.6, 35.9, 25.6, 'pad'], ['ROG Strix G15', 15.6, 35.4, 25.9, 'pad']],
  Microsoft: [['Surface Laptop 13.5″', 13.5, 30.8, 22.3, 'win'], ['Surface Laptop 15″', 15, 33.9, 24.4, 'win'], ['Surface Laptop Go', 12.4, 27.8, 20.6, 'win']],
  Other: [['13.3″ laptop', 13.3, 30.4, 21.2, 'win'], ['14″ laptop', 14, 32.2, 22.4, 'win'], ['15.6″ laptop', 15.6, 35.8, 24.2, 'pad'], ['16″ laptop', 16, 35.6, 24.8, 'pad'], ['17.3″ laptop', 17.3, 39.8, 26.8, 'pad']],
};
const LCOLS = { silver: ['Silver', '#e4e6e9', '#b6b9be'], grey: ['Space grey', '#55575d', '#2b2c30'], black: ['Black', '#2c2d30', '#0e0e10'], gold: ['Gold', '#efdcc9', '#c8ab90'], blue: ['Midnight', '#36435d', '#19202e'] };
const SURFS = { lid: ['Lid', 'Laptop lid', 5.5], kb: ['Keyboard', 'Keyboard area', 3.2], bot: ['Bottom', 'Bottom', 6], pad: ['Mousepad', 'Mousepad', 5] };
const PADS = { std: [25, 21, 'Standard'], xl: [80, 30, 'Desk mat'] };
const SKINS = [
  ['ph-black-king-2', 'Black King', 'photo'],
  ['ph-warrior-angel', 'Warrior Angel', 'photo'],
  ['ph-rose-gold-marble', 'Rose gold marble', 'photo'],
  ['ph-silver-butterflies', 'Silver butterflies', 'photo'],
  ['ph-blue-neon-shards', 'Blue neon shards', 'photo'],
  ['ph-galaxy', 'Blue galaxy', 'photo'],
  ['ph-spidey-collage', 'Spider-Verse collage', 'photo'],
  ['ph-porsche93', 'Porsche 93 race', 'photo'],
  ['ph-spidey-comics', 'Spider-Man comics', 'photo'],
  ['ph-amg-red', 'AMG red grunge', 'photo'],
  ['ph-peaky', 'Peaky Blinders', 'photo'],
  ['ph-stay-focused', 'Stay focused', 'photo'],
  ['ph-kali', 'Kali hacker', 'photo'],
  ['ph-reality', 'Wake up to reality', 'photo'],
  ['ph-circuit', 'Circuit board', 'photo'],
  ['ph-cute-hacker', 'Cute hacker', 'photo'],
  ['ph-code-reaper', 'Code reaper', 'photo'],
  ['ph-mountains', 'Comic mountains', 'photo'],
  ['ph-coder-bomb', 'Coder sticker bomb', 'photo'],
  ['ph-miles', 'Miles Morales', 'photo'],
  ['ph-spidey-scrapbook', 'Spidey scrapbook', 'photo'],
  ['ph-coding', 'Coding doodles', 'photo'],
  ['ph-panther', 'Black Panther blueprint', 'photo'],
  ['ph-waterfall', 'Blossom waterfall', 'photo'],
  ['ph-tech-logos', 'Tech logos', 'photo'],
  ['ph-astronaut', 'Astronaut puzzle', 'photo'],
  ['ph-wasd', 'WASD splash', 'photo'],
  ['ph-batman', 'Dark Knight', 'photo'],
  ['ph-spider-logo', 'Spider logo', 'photo'],
  ['ph-panda', 'Peeking panda', 'photo'],
  ['ph-joker-ink', 'Joker ink', 'photo'],
  ['ph-heisenberg', 'Heisenberg blueprint', 'photo'],
  ['ph-butterfly', 'Glitter butterfly', 'photo'],
  ['ph-heart-pink', 'Finger heart', 'photo'],
  ['ph-heart-fluffy', 'Fluffy finger heart', 'photo'],
  ['ph-popbomb', 'Pop culture bomb', 'photo'],
  ['ph-gojo', 'Satoru Gojo', 'photo'],
  ['ph-graffiti', 'Red graffiti', 'photo'],
  ['ph-starry', 'Starry Night', 'photo'],
  ['ph-boondocks', 'Boondocks', 'photo'],
  ['ph-joker', 'Joker', 'photo'],
  ['ph-marvel', 'Marvel comics', 'photo'],
  ['ph-avengers', 'Avengers', 'photo'],
  ['ph-bvs', 'Batman v Superman', 'photo'],
  ['ph-pink', 'Pink waves', 'photo'],
  ['ph-rose', 'Rose waves', 'photo'],
  ['ph-girlpower', 'Girl power', 'photo'],
  ['ph-tanjiro', 'Demon Slayer', 'photo'],
  ['ph-jinx', 'Jinx', 'photo'],
  ['bomb-code', 'Code · sticker bomb', 'bomb', 'p1-hacker-mode', '#0b1310'], ['bomb-anime', 'Anime · sticker bomb', 'bomb', 'an1-anime-legends', '#151a2c'],
  ['bomb-gaming', 'Gaming · sticker bomb', 'bomb', 'g1-gta-rockstar', '#1d1230'], ['bomb-football', 'Football · sticker bomb', 'bomb', 'f1-club-crests-i', '#0d3b20'],
  ['bomb-marvel', 'Marvel · sticker bomb', 'bomb', 'm2-spider-verse', '#2a0a10'], ['bomb-girly', 'Girly · sticker bomb', 'bomb', 'gen-z-girlies', '#f6d7e6'],
  ['galaxy', 'Galaxy', 'galaxy'], ['carbon', 'Carbon fibre', 'carbon'], ['marble', 'White marble', 'marble'], ['matte', 'Matte black', 'solid', '#141415'], ['sand', 'Sand', 'solid', '#d8cbb6'],
];
const LSAMPLE = { Apple: ['apple-1', 'apple-2'], Dell: ['dell-1'], Asus: ['asus-1', 'asus-2'] }, LSIZE = {"apple-1": [675, 900], "apple-2": [675, 900], "dell-1": [720, 720], "asus-1": [720, 900], "asus-2": [720, 720]};
const SKIN = Object.fromEntries(SKINS.map(s => [s[0], s]));
const lapOf = l => l && BRANDS[l.b] && BRANDS[l.b][l.m];
const D0 = () => ({ lap: null, col: 'silver', pad: 'std', surf: 'lid', skin: { lid: '', kb: '', bot: '', pad: '' }, items: { lid: [], kb: [], bot: [], pad: [] } });
let G = Object.assign(D0(), store.get('sl-design', {})); G.skin = { ...D0().skin, ...G.skin }; G.items = { ...D0().items, ...G.items }; if (!PADS[G.pad]) G.pad = 'std';
for (const k in SURFS) { G.items[k] = (G.items[k] || []).filter(o => CODE[o.c]); if (!SKIN[G.skin[k]]) G.skin[k] = ''; }
if (!LCOLS[G.col]) G.col = 'silver'; if (!SURFS[G.surf]) G.surf = 'lid'; if (G.lap && !lapOf(G.lap)) G.lap = null;
G.on = -1;
const saveG = () => store.set('sl-design', { lap: G.lap, col: G.col, pad: G.pad, surf: G.surf, skin: G.skin, items: G.items, cat: G.cat, pack: G.pack, tab: G.tab });
const dims = (s, d = G) => { if (s === 'pad') return PADS[d.pad || 'std'].slice(0, 2); const m = lapOf(d.lap) || BRANDS.Other[2]; return [m[2], m[3]]; };
const lapName = (d = G) => { const m = lapOf(d.lap); return m ? (d.lap.b === 'Other' ? m[0] : `${d.lap.b} ${m[0]}`) : 'Laptop'; };
const nStick = (d = G) => Object.values(d.items).reduce((a, v) => a + v.length, 0);
const nSkins = (d = G) => Object.values(d.skin).filter(Boolean).length;

// ---- drawing ----
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
const imgs = {};
const loadImg = id => imgs[id] || (imgs[id] = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = `atlas/${id}.${IX}`; }));
const rng = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647;
const skinCache = {};
async function skinArt(id, W, H) {             // returns a canvas with the skin artwork at W×H
  const key = `${id}|${Math.round(W)}|${Math.round(H)}`; if (skinCache[key]) return skinCache[key];
  const s = SKIN[id], c = document.createElement('canvas'); c.width = Math.round(W); c.height = Math.round(H); const g = c.getContext('2d'), r = rng(97);
  if (s[2] === 'photo') { const im = await new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { if (IX === 'webp') { ok(null); return; } const f = new Image(); f.onload = () => ok(f); f.onerror = () => ok(null); f.src = `skins/${id}${W > 700 ? '' : '-s'}.webp`; }; i.src = `skins/${id}${W > 700 ? '' : '-s'}.${IX}`; });
    g.fillStyle = '#222'; g.fillRect(0, 0, W, H);
    if (im) { const k = Math.max(W / im.width, H / im.height), w = im.width * k, h = im.height * k; g.drawImage(im, (W - w) / 2, (H - h) / 2, w, h); } }
  if (s[2] === 'solid') { g.fillStyle = s[3]; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,.035)'; for (let i = 0; i < W * H / 40; i++) g.fillRect(r() * W, r() * H, 1, 1); }
  if (s[2] === 'galaxy') {
    g.fillStyle = '#07061a'; g.fillRect(0, 0, W, H);
    [['#6b2fd6', .3, .7, .55], ['#d63f8c', .75, .25, .45], ['#1e5bd6', .85, .85, .4], ['#ff7a3a', .15, .15, .25]].forEach(([col, x, y, rad]) => {
      const gr = g.createRadialGradient(x * W, y * H, 0, x * W, y * H, rad * W); gr.addColorStop(0, col + 'cc'); gr.addColorStop(1, col + '00'); g.fillStyle = gr; g.fillRect(0, 0, W, H); });
    for (let i = 0; i < W * H / 220; i++) { const a = r(); g.fillStyle = `rgba(255,255,255,${.3 + a * .7})`; g.beginPath(); g.arc(r() * W, r() * H, a > .97 ? 1.6 : a * .9 + .2, 0, 7); g.fill(); }
  }
  if (s[2] === 'carbon') {
    g.fillStyle = '#121212'; g.fillRect(0, 0, W, H); const t = Math.max(4, W / 70);
    for (let y = 0; y < H; y += t) for (let x = 0; x < W; x += t) { const odd = ((x / t | 0) + (y / t | 0)) % 2;
      const gr = g.createLinearGradient(x, y, odd ? x + t : x, odd ? y : y + t); gr.addColorStop(0, '#2b2b2b'); gr.addColorStop(.5, '#3a3a3a'); gr.addColorStop(1, '#1a1a1a'); g.fillStyle = gr; g.fillRect(x + .5, y + .5, t - 1, t - 1); }
  }
  if (s[2] === 'marble') {
    const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#f4f2ee'); gr.addColorStop(1, '#e6e1d9'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 14; i++) { g.strokeStyle = `rgba(${90 + r() * 40},${90 + r() * 40},${100 + r() * 40},${.12 + r() * .25})`; g.lineWidth = .4 + r() * 1.8;
      g.beginPath(); let x = r() * W, y = -10; g.moveTo(x, y); while (y < H + 10) { const nx = x + (r() - .45) * W * .18, ny = y + r() * H * .22; g.quadraticCurveTo(x + (r() - .5) * W * .2, (y + ny) / 2, nx, ny); x = nx; y = ny; } g.stroke(); }
  }
  if (s[2] === 'bomb') {
    g.fillStyle = s[4]; g.fillRect(0, 0, W, H);
    const p = PK[s[3]], im = await loadImg(p.id).catch(() => null);
    if (im) { const cell = Math.max(W, H) / 6.5, cols = Math.ceil(W / cell) + 1, rows = Math.ceil(H / cell) + 1; let k = 0;
      for (let pass = 0; pass < 2; pass++) for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const it = p.items[(k++ * 7) % p.items.length], sz = cell * (1.05 + r() * .35), sc = sz / Math.max(it[3], it[4]);
        g.save(); g.translate((x + (pass ? .5 : 0) + (r() - .5) * .3) * cell, (y + (pass ? .5 : 0) + (r() - .5) * .3) * cell); g.rotate((r() - .5) * .9);
        g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 4; g.drawImage(im, it[1], it[2], it[3], it[4], -it[3] * sc / 2, -it[4] * sc / 2, it[3] * sc, it[4] * sc); g.restore(); } }
  }
  return skinCache[key] = c;
}
// the laptop surface itself; skin goes under the keys on the keyboard view
async function paintSurf(g, surf, W, H, d = G) {
  const [, a, b] = LCOLS[d.col], light = ['silver', 'gold'].includes(d.col), ink = light ? 'rgba(0,0,0,' : 'rgba(255,255,255,', m = lapOf(d.lap) || BRANDS.Other[2];
  if (surf === 'pad') { const rad = Math.min(W, H) * .05; g.save(); rr(g, 0, 0, W, H, rad); g.clip(); g.fillStyle = '#141416'; g.fillRect(0, 0, W, H);
    const r0 = rng(11); g.fillStyle = 'rgba(255,255,255,.035)'; for (let i = 0; i < W * H / 50; i++) g.fillRect(r0() * W, r0() * H, 1, 1);
    if (d.skin.pad) g.drawImage(await skinArt(d.skin.pad, W, H), 0, 0, W, H);
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = Math.max(1, W / 260); g.setLineDash([W / 90, W / 160]); const m = Math.min(W, H) * .022; rr(g, m, m, W - 2 * m, H - 2 * m, rad * .8); g.stroke(); g.setLineDash([]); g.restore(); return; }
  const rad = Math.min(W, H) * .045, lg = g.createLinearGradient(0, 0, W, H); lg.addColorStop(0, a); lg.addColorStop(.55, b); lg.addColorStop(1, a);
  g.save(); rr(g, 0, 0, W, H, rad); g.clip(); g.fillStyle = lg; g.fillRect(0, 0, W, H);
  if (d.skin[surf]) g.drawImage(await skinArt(d.skin[surf], W, H), 0, 0, W, H);
  if (surf === 'lid' && !d.skin.lid) { g.fillStyle = ink + '.07)'; g.beginPath(); g.arc(W / 2, H / 2, W * .04, 0, 7); g.fill(); }
  if (surf === 'kb') {
    const mac = m[4] === 'mac', pad = m[4] === 'pad', kx = W * (mac ? .1 : .06), ky = H * .06, kw = W * (mac ? .8 : .88), kh = H * .5;
    g.fillStyle = 'rgba(0,0,0,.28)'; rr(g, kx - W * .012, ky - H * .015, kw + W * .024, kh + H * .03, W * .01); g.fill();
    const rows = [[1, 14], [14], [1.5, 12, 1.5], [1.8, 11, 2.2], [2.3, 10, 2.7], [1, 1, 1, 1.2, 5.5, 1.2, 1, 1, 1]], kcol = light && !d.skin.kb ? '#26272b' : '#0f1012';
    const mainW = pad ? kw * .79 : kw;
    rows.forEach((row, ri) => { const rh = kh / rows.length, y = ky + ri * rh + rh * .1, keys = [];
      row.forEach((v, i) => { if (row.length <= 3 && Number.isInteger(v) && v > 2) for (let j = 0; j < v; j++) keys.push(1); else keys.push(v); });
      const gap = kw * .006, tot = keys.reduce((s, v) => s + v, 0); let x = kx;
      keys.forEach(v => { const w = v / tot * (mainW - gap * (keys.length - 1)); g.fillStyle = kcol; rr(g, x, y, w, rh * (ri === 0 ? .6 : .8), rh * .12); g.fill(); x += w + gap; });
      if (pad) for (let j = 0; j < 4; j++) { const w = (kw - mainW - gap * 4) / 4; g.fillStyle = kcol; rr(g, kx + mainW + gap + j * (w + gap), y, w, rh * (ri === 0 ? .6 : .8), rh * .12); g.fill(); } });
    g.fillStyle = ink + '.09)'; g.strokeStyle = ink + '.18)'; g.lineWidth = 1; const tw = W * (mac ? .38 : .3), th = H * .3; rr(g, (W - tw) / 2 - (pad ? W * .06 : 0), H * .63, tw, th, W * .012); g.fill(); g.stroke();
  }
  if (surf === 'bot') {
    g.fillStyle = ink + '.10)'; for (let i = 0; i < 26; i++) { rr(g, W * .3 + i * W * .016, H * .1, W * .007, H * .22, 2); g.fill(); }
    g.fillStyle = 'rgba(0,0,0,.5)'; [[.08, .1], [.92, .1], [.08, .9], [.92, .9]].forEach(([x, y]) => { rr(g, x * W - W * .045, y * H - H * .02, W * .09, H * .04, H * .02); g.fill(); });
    g.fillStyle = ink + '.22)'; [[.05, .5], [.95, .5], [.5, .94], [.3, .94], [.7, .94]].forEach(([x, y]) => { g.beginPath(); g.arc(x * W, y * H, W * .006, 0, 7); g.fill(); });
  }
  const sh = g.createLinearGradient(0, 0, W, H); sh.addColorStop(0, 'rgba(255,255,255,.16)'); sh.addColorStop(.35, 'rgba(255,255,255,0)'); sh.addColorStop(.7, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(255,255,255,.05)');
  g.fillStyle = sh; g.fillRect(0, 0, W, H); g.restore();
  g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1; rr(g, .5, .5, W - 1, H - 1, rad); g.stroke();
}
async function paintStickers(g, surf, W, H, d = G) {
  g.save(); rr(g, 0, 0, W, H, Math.min(W, H) * .045); g.clip();
  for (const o of d.items[surf]) { const { p, it } = CODE[o.c], im = await loadImg(p.id).catch(() => null); if (!im) continue;
    const L = o.s * W, k = L / Math.max(it[3], it[4]), w = it[3] * k, h = it[4] * k;
    g.save(); g.translate(o.x * W, o.y * H); g.rotate(o.r * Math.PI / 180);     g.drawImage(im, it[1], it[2], it[3], it[4], -w / 2, -h / 2, w, h); g.restore(); }
  g.restore();
}
async function designPicture(d = G, H = 420, onlyUsed = true) {   // all decorated surfaces side by side
  const used = Object.keys(SURFS).filter(k => !onlyUsed || d.items[k].length || d.skin[k]); if (!used.length) used.push('lid');
  const pad = Math.round(H * .07), lab = Math.round(H * .12), ws = used.map(k => { const [a, b] = dims(k, d); return Math.round(H * a / b); }), xs = ws.map((_, i) => pad + ws.slice(0, i).reduce((a, b) => a + b + pad, 0));
  const cv = document.createElement('canvas'); cv.width = ws.reduce((a, b) => a + b, 0) + pad * (used.length + 1); cv.height = H + pad * 2 + lab; const g = cv.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, cv.width, cv.height);
  for (const [i, k] of used.entries()) { const w = ws[i]; g.save(); g.translate(xs[i], pad); await paintSurf(g, k, w, H, d); await paintStickers(g, k, w, H, d); g.restore();
    g.fillStyle = '#8c8c8c'; g.font = `${Math.round(lab * .32)}px "Geist Mono", monospace`; g.textAlign = 'center';
    g.fillText(`${k === 'pad' ? PADS[d.pad || 'std'][2].toUpperCase() + ' MOUSEPAD' : SURFS[k][1].toUpperCase()}${d.skin[k] ? ' · ' + SKIN[d.skin[k]][1].toUpperCase() : ''}${d.items[k].length ? ' · ' + d.items[k].length + ' STICKERS' : ''}`, xs[i] + w / 2, pad + H + lab * .7); }
  return cv;
}
const skinThumb = async (id, el, w = 300, h = 200) => { const c = await skinArt(id, w, h), x = document.createElement('canvas'); x.width = w; x.height = h;
  const g = x.getContext('2d'); g.save(); rr(g, 0, 0, w, h, h * .07); g.clip(); g.drawImage(c, 0, 0); g.restore(); el.innerHTML = ''; el.appendChild(x); };

// ---- step 1: which laptop ----
function vPick() {
  const cur = G.lap || { b: 'HP', m: -1 }; let b = cur.b, mi = G.lap ? G.lap.m : -1, col = G.col;
  app.innerHTML = `<section class="sec dsg">
    <div class="kick-row"><span>Design · step 1 of 2</span><span>Your laptop</span></div>
    <h1 class="h1">Which laptop <em>is yours?</em></h1>
    <p class="sub">We draw your exact model at its real size, so every sticker and skin fits.</p>
    <div class="lbl" style="margin:22px 0 10px">Brand</div><div class="brands" id="pk-b"></div>
    <div class="lsamp" id="pk-s"></div>
    <div class="lbl" style="margin:22px 0 4px">Model</div><div class="models" id="pk-m"></div>
    <div class="lbl" style="margin:22px 0 10px">Colour</div><div class="lcols" id="pk-c"></div>
    <button class="btn y" type="button" id="pk-go" style="width:100%;margin-top:24px">Start designing</button>
    <p class="small" style="margin-top:12px">Not sure of your model? Look at the sticker under your laptop, or pick "Other" and choose the screen size.</p>
  </section>${footer}`;
  const draw = () => {
    $('#pk-b').innerHTML = Object.keys(BRANDS).map(k => `<button type="button" class="chip ${k === b ? 'on' : ''}" data-b="${k}">${k}</button>`).join('');
    const sm = LSAMPLE[b] || []; $('#pk-s').innerHTML = sm.length ? `<div class="lbl" style="margin:20px 0 8px">Real ${b} laptops</div><div class="hs lsr">${sm.map(k => `<img src="laptops/${k}.${IX}" width="${LSIZE[k][0]}" height="${LSIZE[k][1]}" alt="${b} laptop" loading="lazy">`).join('')}</div>` : '';
    $('#pk-m').innerHTML = BRANDS[b].map((m, i) => `<button type="button" class="mrow ${i === mi ? 'on' : ''}" data-m="${i}"><span>${m[0]}</span><span class="lbl">${m[2]} × ${m[3]} cm${i === mi ? ' ✓' : ''}</span></button>`).join('');
    $('#pk-c').innerHTML = Object.entries(LCOLS).map(([k, v]) => `<button type="button" class="lsw ${k === col ? 'on' : ''}" data-c="${k}" aria-label="${v[0]}"><i style="background:linear-gradient(135deg,${v[1]},${v[2]})"></i><span>${v[0]}</span></button>`).join('');
    $('#pk-go').disabled = mi < 0; $('#pk-go').style.opacity = mi < 0 ? .4 : 1;
  };
  app.querySelector('.dsg').onclick = e => { const t = e.target.closest('[data-b],[data-m],[data-c]'); if (!t) return;
    if (t.dataset.b) { b = t.dataset.b; mi = -1; } if (t.dataset.m) mi = +t.dataset.m; if (t.dataset.c) col = t.dataset.c; draw(); };
  $('#pk-go').onclick = () => { if (mi < 0) { toast('Pick your model first'); return; } G.lap = { b, m: mi }; G.col = col; G.mineId = null; saveG(); if (location.hash === '#design') render(); else location.hash = 'design'; };
  draw();
}

// ---- step 2: the editor ----
function vDesign() {
  if (!G.lap) return vPick();
  const tab = G.tab || 'stickers';
  app.innerHTML = `<section class="studio2">
    <div class="ed-main">
      <div class="kick-row ed-k"><span>${esc(lapName())} · ${LCOLS[G.col][0]}</span><a href="#design-pick">Change laptop</a></div>
      <div class="hs" id="ed-pad" hidden>${Object.entries(PADS).map(([k, v]) => `<button type="button" class="chip sm" data-pad="${k}">${v[2]} · ${v[0]} × ${v[1]} cm</button>`).join('')}</div>
      <div class="seg" id="ed-s">${Object.entries(SURFS).map(([k, v]) => `<button type="button" data-surf="${k}">${v[0]}<i></i></button>`).join('')}</div>
      <div class="stagewrap" id="stagewrap"><div class="stage" id="stage"><canvas id="st-bg"></canvas><div class="empty" id="st-empty"></div><span class="cm" id="st-cm" hidden></span></div></div>
      <div class="dims" id="st-dims"></div>
    </div>
    <aside class="drawer2">
      <div class="seg" id="ed-t"><button type="button" data-tab="stickers">Stickers</button><button type="button" data-tab="skins">Skins</button><button type="button" data-tab="inspo">Inspo</button></div>
      <div id="ed-pane"></div>
      <div class="acts2"><button class="btn o" type="button" id="st-undo">Undo</button><button class="btn o" type="button" id="st-save">Save</button><button class="btn y" type="button" id="st-done">Add to cart</button></div>
    </aside>
  </section>`;
  const stage = $('#stage'), bg = $('#st-bg'), wrap = $('#stagewrap'); let hist = [], tabNow = tab;
  const items = () => G.items[G.surf], snap = () => { hist.push(JSON.stringify({ i: G.items, s: G.skin })); if (hist.length > 60) hist.shift(); };
  const dimsCm = () => dims(G.surf);
  const head = () => { $('#ed-pad').hidden = G.surf !== 'pad'; document.querySelectorAll('#ed-pad [data-pad]').forEach(b => b.classList.toggle('on', b.dataset.pad === G.pad)); document.querySelectorAll('#ed-s [data-surf]').forEach(b => { b.classList.toggle('on', b.dataset.surf === G.surf); const n = G.items[b.dataset.surf].length + (G.skin[b.dataset.surf] ? 1 : 0); b.querySelector('i').textContent = n ? ` ${n}` : ''; });
    document.querySelectorAll('#ed-t [data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === tabNow));
    const n = nStick(); $('#st-done').textContent = n || nSkins() ? `Add to cart${n ? ` · ${CUR}${n * PRICE}` : ''}` : 'Add to cart'; };
  let paintTok = 0;
  async function layout() {
    const [w, h] = dimsCm(), ar = w / h, avail = wrap.clientWidth, mob = innerWidth < 1000, maxH = mob ? Math.max(G.surf === 'pad' && G.pad === 'xl' ? 110 : 170, innerHeight * .3) : Math.min(innerHeight * .62, 560);
    let sw = avail, sh = sw / ar; if (sh > maxH) { sh = maxH; sw = sh * ar; }
    stage.style.width = sw + 'px'; stage.style.height = sh + 'px'; stage.style.borderRadius = Math.min(sw, sh) * .045 + 'px';
    const dpr = Math.min(2, devicePixelRatio || 1); bg.width = sw * dpr; bg.height = sh * dpr; bg.style.width = sw + 'px'; bg.style.height = sh + 'px';
    const tok = ++paintTok, off = document.createElement('canvas'); off.width = bg.width; off.height = bg.height; const og = off.getContext('2d'); og.scale(dpr, dpr);
    $('#st-dims').textContent = `${SURFS[G.surf][1]}${G.skin[G.surf] ? ' · ' + SKIN[G.skin[G.surf]][1] : ''} · ${w} × ${h} cm`;
    $('#st-empty').innerHTML = G.surf === 'pad' ? 'Pick a skin for the whole mousepad,<br>or add stickers to be printed on it.' : G.surf === 'kb' ? 'Stickers go on the palm rest.<br>Tap one below, then drag it into place.' : 'Tap a sticker below to stick it here.<br>Drag to move, pinch to resize.';
    stage.classList.toggle('is-dark', G.surf === 'pad' || !['silver', 'gold'].includes(G.col) || !!G.skin[G.surf]);
    draw(); await paintSurf(og, G.surf, sw, sh); if (tok !== paintTok) return;
    const g = bg.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, bg.width, bg.height); g.drawImage(off, 0, 0);
  }
  function draw() {
    const W = stage.clientWidth, H = stage.clientHeight; stage.querySelectorAll('.it').forEach(e => e.remove());
    items().forEach((o, i) => { const { p, it } = CODE[o.c], L = o.s * W, k = L / Math.max(it[3], it[4]), w = it[3] * k, h = it[4] * k;
      const el = document.createElement('div'); el.className = 'it' + (i === G.on ? ' on' : ''); el.dataset.i = i;
      el.style.cssText = `width:${w}px;height:${h}px;transform:translate(${o.x * W - w / 2}px,${o.y * H - h / 2}px) rotate(${o.r}deg);background:url(atlas/${p.id}.${IX}) ${-it[1] * k}px ${-it[2] * k}px/${p.aw * k}px ${p.ah * k}px no-repeat`;
      if (i === G.on) el.innerHTML = `<span class="h up" data-a="up" title="Bring to front">↑</span><span class="h del" data-a="del" title="Remove">×</span><span class="h rs" data-a="rs" title="Resize and rotate">⤡</span>`;
      stage.appendChild(el); });
    $('#st-empty').hidden = items().length > 0 || !!G.skin[G.surf]; head();
  }
  // drawer panes
  function pane() {
    const p = $('#ed-pane');
    if (tabNow === 'stickers') {
      const c = CAT[G.cat] || D.cats[0]; G.cat = c.id; if (!c.packs.includes(G.pack)) G.pack = c.packs[0]; const pk = PK[G.pack];
      p.innerHTML = `<div class="hs" id="st-cats">${D.cats.map(x => `<button type="button" class="chip ${x.id === c.id ? 'on' : ''}" data-cat="${x.id}">${esc(x.name)}</button>`).join('')}</div>
        <div class="hs" id="st-packs">${c.packs.map(id => `<button type="button" class="chip sm ${id === G.pack ? 'on' : ''}" data-pk="${id}">${esc(PK[id].nice)}</button>`).join('')}</div>
        <div class="tray" id="tray">${pk.items.map(it => `<button type="button" class="tile" data-c="${it[0]}" aria-label="Stick ${it[0]}">${spr(pk, it, 50)}<span class="code">${it[0]}</span></button>`).join('')}</div>
        <div class="trayacts"><button type="button" class="lnk" id="st-fill">Fill with this pack</button><button type="button" class="lnk" id="st-clear">Clear ${SURFS[G.surf][0].toLowerCase()}</button></div>`;
      trayEvents();
      $('#st-fill').onclick = () => { snap(); const [w, h] = dimsCm(), sz = SURFS[G.surf][2], cols = Math.max(1, Math.round(w / (sz * 1.3))), rows = Math.max(1, Math.round(h * (G.surf === 'kb' ? .4 : 1) / (sz * 1.3)));
        [...pk.items].sort(() => Math.random() - .5).slice(0, cols * rows).forEach((it, k) => items().push({ c: it[0], x: (k % cols + .5) / cols + (Math.random() - .5) * .04,
          y: G.surf === 'kb' ? .62 + (Math.floor(k / cols) + .5) / rows * .36 : (Math.floor(k / cols) + .5) / rows + (Math.random() - .5) * .05, s: sz * (.85 + Math.random() * .3) / w, r: Math.round(Math.random() * 18 - 9) }));
        G.on = -1; saveG(); draw(); };
      $('#st-clear').onclick = () => { if (!items().length) return; snap(); G.items[G.surf] = []; G.on = -1; saveG(); draw(); toast('Cleared. Undo brings them back.'); };
    } else if (tabNow === 'skins') {
      p.innerHTML = `<div class="skgrid">${[['', 'No skin'], ...SKINS].map(s => `<button type="button" class="skt ${G.skin[G.surf] === s[0] ? 'on' : ''}" data-skin="${s[0]}"><span class="sk" data-art="${s[0]}">${s[0] ? '' : '<b>∅</b>'}</span><span class="lbl">${esc(s[1].replace(' · sticker bomb', ' bomb'))}</span></button>`).join('')}
        <button type="button" class="skt" id="sk-own"><span class="sk own"><b>＋</b></span><span class="lbl">Your picture</span></button></div>
        <p class="small" style="margin-top:8px">The first ${SKINS.filter(s => s[2] === 'photo').length} are real skins we've printed. The skin covers the whole ${SURFS[G.surf][1].toLowerCase()}. Stickers go on top. Skin prices are confirmed on WhatsApp.</p>`;
      p.querySelectorAll('[data-art]').forEach(el => { if (el.dataset.art) skinThumb(el.dataset.art, el, 150, 100); });
      p.querySelector('.skgrid').onclick = e => { const b = e.target.closest('[data-skin]'); if (!b) return; snap(); G.skin[G.surf] = b.dataset.skin; saveG(); pane(); layout(); };
      $('#sk-own').onclick = () => { openInspo(); $('#i-idea').value = `A ${SURFS[G.surf][1].toLowerCase()} skin for my ${lapName()} with my own picture`; };
    } else {
      p.innerHTML = INS.length ? `<div class="itray">${INS.map((x, i) => `<button type="button" data-i="${i}" style="background:${x.c}"><img src="inspo/sm/${x.id}.${IX}" alt="${esc(x.alt)}" loading="lazy"></button>`).join('')}</div><p class="small" style="margin-top:8px">Copy a look you like. Tap a photo to see it bigger.</p>` : '<p class="small">Inspiration photos are on the way.</p>';
      const t = p.querySelector('.itray'); if (t) t.onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; ivList = INS.map((x, i) => i); openIv(+b.dataset.i); };
    }
    head();
  }
  const add = (code, fx, fy) => { snap(); const w = dimsCm()[0];
    items().push({ c: code, x: fx ?? .2 + Math.random() * .6, y: fy ?? (G.surf === 'kb' ? .7 + Math.random() * .2 : .25 + Math.random() * .5), s: Math.min(.6, SURFS[G.surf][2] / w), r: Math.round(Math.random() * 14 - 7) });
    G.on = items().length - 1; buzz(); saveG(); draw(); };
  function trayEvents() {
    const tray = $('#tray'); let tg = null;
    $('#st-cats').onclick = e => { const b = e.target.closest('[data-cat]'); if (b) { G.cat = b.dataset.cat; G.pack = CAT[G.cat].packs[0]; saveG(); pane(); } };
    $('#st-packs').onclick = e => { const b = e.target.closest('[data-pk]'); if (b) { G.pack = b.dataset.pk; saveG(); pane(); } };
    tray.addEventListener('pointerdown', e => { const t = e.target.closest('.tile'); if (t) tg = { c: t.dataset.c, x: e.clientX, y: e.clientY, g: null, fine: e.pointerType === 'mouse' }; });
    tray.addEventListener('pointermove', e => { if (!tg) return; const d = Math.hypot(e.clientX - tg.x, e.clientY - tg.y);
      if (!tg.fine && d > 10) { tg = null; return; }
      if (tg.fine && !tg.g && d > 8) { const { p, it } = CODE[tg.c]; tg.g = document.createElement('div'); tg.g.className = 'ghost'; tg.g.innerHTML = spr(p, it, 80); document.body.appendChild(tg.g); tray.setPointerCapture(e.pointerId); }
      if (tg.g) { tg.g.style.left = e.clientX + 'px'; tg.g.style.top = e.clientY + 'px'; } });
    tray.addEventListener('pointerup', e => { if (!tg) return; const r = stage.getBoundingClientRect();
      if (tg.g) { tg.g.remove(); if (e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) add(tg.c, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); }
      else add(tg.c); tg = null; });
    tray.addEventListener('pointercancel', () => { if (tg && tg.g) tg.g.remove(); tg = null; });
    tray.addEventListener('click', e => { if (e.detail === 0) { const t = e.target.closest('.tile'); if (t) add(t.dataset.c); } });
  }
  // stage gestures
  const showCm = o => { const c = $('#st-cm'); c.hidden = !o; if (o) c.textContent = `${(o.s * dimsCm()[0]).toFixed(1)} cm`; };
  const pts = new Map(); let drag = null; const R = () => stage.getBoundingClientRect();
  stage.addEventListener('pointerdown', e => {
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); const h = e.target.closest('.h'), el = e.target.closest('.it'), r = R(), its = items();
    if (pts.size === 2 && G.on >= 0) { const [a, b] = [...pts.values()], o = its[G.on];
      drag = { m: 'pinch', i: G.on, d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, a0: Math.atan2(b.y - a.y, b.x - a.x), s0: o.s, r0: o.r }; stage.setPointerCapture(e.pointerId); e.preventDefault(); return; }
    if (h) { e.stopPropagation(); const i = G.on, o = its[i];
      if (h.dataset.a === 'del') { snap(); its.splice(i, 1); G.on = -1; saveG(); draw(); return; }
      if (h.dataset.a === 'up') { snap(); its.push(its.splice(i, 1)[0]); G.on = its.length - 1; saveG(); draw(); return; }
      snap(); const cx = r.left + o.x * r.width, cy = r.top + o.y * r.height;
      drag = { m: 'rs', i, cx, cy, d0: Math.hypot(e.clientX - cx, e.clientY - cy) || 1, a0: Math.atan2(e.clientY - cy, e.clientX - cx), s0: o.s, r0: o.r };
    } else if (el) { const i = +el.dataset.i; snap(); G.on = i; drag = { m: 'mv', i, ox: e.clientX, oy: e.clientY, x0: its[i].x, y0: its[i].y }; draw(); }
    else { G.on = -1; draw(); return; }
    stage.setPointerCapture(e.pointerId); e.preventDefault();
  });
  stage.addEventListener('pointermove', e => { if (pts.has(e.pointerId)) pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (!drag) return; const r = R(), o = items()[drag.i]; if (!o) return; const mx = Math.min(.9, 14 / dimsCm()[0]), mn = 1.5 / dimsCm()[0];
    if (drag.m === 'pinch' && pts.size >= 2) { const [a, b] = [...pts.values()]; o.s = Math.min(mx, Math.max(mn, drag.s0 * Math.hypot(a.x - b.x, a.y - b.y) / drag.d0)); o.r = Math.round(drag.r0 + (Math.atan2(b.y - a.y, b.x - a.x) - drag.a0) * 180 / Math.PI); showCm(o); }
    else if (drag.m === 'mv') { o.x = Math.min(1, Math.max(0, drag.x0 + (e.clientX - drag.ox) / r.width)); o.y = Math.min(1, Math.max(0, drag.y0 + (e.clientY - drag.oy) / r.height)); }
    else if (drag.m === 'rs') { o.s = Math.min(mx, Math.max(mn, drag.s0 * Math.hypot(e.clientX - drag.cx, e.clientY - drag.cy) / drag.d0)); o.r = Math.round(drag.r0 + (Math.atan2(e.clientY - drag.cy, e.clientX - drag.cx) - drag.a0) * 180 / Math.PI); showCm(o); }
    draw(); });
  const end = e => { pts.delete(e.pointerId); if (drag && (drag.m !== 'pinch' || pts.size < 2)) { drag = null; showCm(null); saveG(); } };
  stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
  $('#ed-pad').onclick = e => { const b = e.target.closest('[data-pad]'); if (!b) return; G.pad = b.dataset.pad; saveG(); layout(); };
  $('#ed-s').onclick = e => { const b = e.target.closest('[data-surf]'); if (!b) return; G.surf = b.dataset.surf; G.on = -1; saveG(); layout(); if (tabNow !== 'stickers') pane(); else head(); };
  $('#ed-t').onclick = e => { const b = e.target.closest('[data-tab]'); if (!b) return; tabNow = G.tab = b.dataset.tab; saveG(); pane(); };
  $('#st-undo').onclick = () => { if (!hist.length) { toast('Nothing to undo'); return; } const h = JSON.parse(hist.pop()); G.items = h.i; G.skin = h.s; G.on = -1; saveG(); layout(); if (tabNow === 'skins') pane(); };
  $('#st-save').onclick = () => saveMine();
  $('#st-done').onclick = () => designToCart();
  pane(); new ResizeObserver(() => layout()).observe(wrap); layout();
}
const designSnap = () => ({ lap: G.lap, col: G.col, pad: G.pad, skin: { ...G.skin }, items: JSON.parse(JSON.stringify(G.items)) });
async function saveMine(silent) {
  if (!nStick() && !nSkins()) { toast('Add a sticker or a skin first'); return; }
  const d = designSnap(), pic = await designPicture(d, 160, false), t = document.createElement('canvas'); t.width = 360; t.height = Math.round(360 * pic.height / pic.width);
  t.getContext('2d').drawImage(pic, 0, 0, t.width, t.height);
  const mine = store.get('sl-mine', []).filter(m => m.id !== G.mineId); G.mineId = G.mineId || Date.now().toString(36);
  mine.unshift({ id: G.mineId, at: Date.now(), name: `${lapName(d)}`, d, thumb: t.toDataURL('image/jpeg', .72) }); store.set('sl-mine', mine.slice(0, 12)); saveG();
  if (!silent) toast('Saved to Inspo → Mine');
}
let designCartBusy=false;
async function designToCart(snapshot,{navigate=true}={}) {
  if(designCartBusy)return;
  const design=fromV3Design(snapshot||designSnap()), stickerCount=Object.values(design.items||{}).flat().filter(o=>!isFree(o.c)).length, skinCount=dsgSkins(design)+(dsgPad(design)?1:0);
  if(!stickerCount&&!skinCount){toast('Add a sticker or a skin first');return;}
  const go=$('#pkgo')||$('#st-done');designCartBusy=true;if(go){go.disabled=true;go.textContent='Saving your design…';}
  try{
    const designs=cleanDesigns(),id=design.cartId||EDIT,existing=id?designs.findIndex(x=>x.id===id):-1;
    if(id&&existing<0){toast('That cart design is no longer there. Return to your cart and try again.');return;}
    const key=designKey(design),duplicate=!id?designs.findIndex(x=>designKey(x.d)===key):-1;
    if(existing>=0)designs[existing]={id,q:Math.max(1,+designs[existing].q||1),d:design};
    else if(duplicate>=0){designs[duplicate]={...designs[duplicate],q:Math.min(99,Math.max(1,+designs[duplicate].q||1)+1)};toast('Same design: added one more copy to that cart item.');}
    else designs.push({id:`d-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,7)}`,q:1,d:design});
    const next=designs.slice(-20);store.set('sl-designs',next);store.set('sl-dsg',next[0]?.d||null);saveCart();updBar();buzz();toast('Design added to your cart');
    saveMine(true).catch(()=>{});if(navigate)location.href='/#cart';return true;
  }catch(e){toast(e.message||'Could not save your design. Try again.');}
  finally{designCartBusy=false;if(go){go.disabled=false;go.textContent='Add to cart';}}
}
const dsgLine = d => !d ? '' : d.v === 3 ? `${d.name} (${d.col}): ` + Object.keys(d.items).filter(k => (d.items[k] || []).length || (d.skin || {})[k]).map(k => `${{ lid: 'lid', kb: 'keyboard', bot: 'bottom' }[k]}${d.skin[k] ? ' with ' + (String(d.skin[k]).startsWith('up:') ? 'your own artwork' : SKIN[d.skin[k]] ? SKIN[d.skin[k]][1] : d.skin[k].replace('s-', '').replace('ph-', '')) + ' skin' : ''}${d.items[k].length ? `${d.skin[k] ? ' +' : ''} ${d.items[k].length} sticker${d.items[k].length > 1 ? 's' : ''}` : ''}`).join(', ') + (d.skin && d.skin.pad ? `, trackpad with ${SKIN[d.skin.pad] ? SKIN[d.skin.pad][1] : d.skin.pad.replace('s-', '').replace('ph-', '')} skin` : '') : `${lapName(d)} (${LCOLS[d.col][0]}): ` + Object.keys(SURFS).filter(k => (d.items[k] || []).length || (d.skin || {})[k]).map(k => `${k === 'pad' ? (PADS[d.pad || 'std'][2] + ' mousepad ' + PADS[d.pad || 'std'][0] + '×' + PADS[d.pad || 'std'][1] + ' cm').toLowerCase() : SURFS[k][0].toLowerCase()}${d.skin[k] ? ' with ' + SKIN[d.skin[k]][1] + ' skin' : ''}${d.items[k].length ? `${d.skin[k] ? ' +' : ''} ${d.items[k].length} sticker${d.items[k].length > 1 ? 's' : ''}` : ''}`).join(', ');
const dsgPack = d => d && d.v === 3 ? { v: 3, n: d.name, c: d.col, k: d.skin, i: Object.fromEntries(Object.entries(d.items).map(([k, v]) => [k, v.map(o => [o.c, +o.x.toFixed(3), +o.y.toFixed(3), +o.s.toFixed(3), o.r])])) } : d && { l: [d.lap.b, d.lap.m], c: d.col, p: d.pad, k: d.skin, i: Object.fromEntries(Object.entries(d.items).map(([k, v]) => [k, v.map(o => [o.c, +o.x.toFixed(3), +o.y.toFixed(3), +o.s.toFixed(3), o.r])])) };
const dsgUnpack = p => p && p.v === 3 ? { v: 3, name: p.n, col: p.c, skin: { lid: '', kb: '', bot: '', ...p.k }, items: Object.fromEntries(Object.entries({ lid: [], kb: [], bot: [], ...p.i }).map(([k, v]) => [k, v.filter(o => CODE[o[0]]).map(([c, x, y, s, r]) => ({ c, x, y, s, r }))])) } : p && { lap: { b: p.l[0], m: p.l[1] }, col: p.c, pad: p.p || 'std', skin: { lid: '', kb: '', bot: '', pad: '', ...p.k }, items: Object.fromEntries(Object.entries({ lid: [], kb: [], bot: [], pad: [], ...p.i }).map(([k, v]) => [k, v.filter(o => CODE[o[0]]).map(([c, x, y, s, r]) => ({ c, x, y, s, r }))])) };

// ---- inspo: Ideas | Mine ----
function vMine() {
  const mine = store.get('sl-mine', []);
  app.innerHTML = `<section class="sec" style="padding-top:18px">
    <div class="seg iseg"><a href="#inspo">Ideas</a><a href="#mine" class="on">Mine</a></div>
    <div class="ihead"><div><h1 class="h1">Your <em>designs.</em></h1><p class="sub">Saved on this phone. Tap one to keep editing or to order it.</p></div></div>
    ${mine.length ? `<div class="mine">${mine.map(m => `<div class="mcard"><button type="button" class="mimg" data-open="${m.id}"><img src="${m.thumb}" alt="${esc(m.name)} design"></button>
      <div class="mmeta"><div><b>${esc(m.name)}</b><span class="lbl">${nStick(m.d)} stickers${nSkins(m.d) ? ' · ' + nSkins(m.d) + ' skin' + (nSkins(m.d) > 1 ? 's' : '') : ''} · ${new Date(m.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span></div><button type="button" class="lnk" data-del="${m.id}">Delete</button></div></div>`).join('')}</div>`
      : `<div class="insempty">Nothing saved yet. Design your laptop and tap <b>Save</b>, and it shows up here.<div style="margin-top:14px"><a class="btn y" href="#design">Start designing</a></div></div>`}
    <button type="button" class="xcard" id="ins-own" style="margin-top:18px"><span class="xicon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></span><span><b>Send your own idea</b><small>A picture, a name or a logo, as stickers or a full skin. From ${CUR}15.</small></span></button>
  </section>${footer}`;
  $('#ins-own').onclick = openInspo;
  const m = app.querySelector('.mine'); if (m) m.onclick = e => { const o = e.target.closest('[data-open]'), d = e.target.closest('[data-del]');
    if (o) { const x = store.get('sl-mine', []).find(y => y.id === o.dataset.open); if (!x) return; if (x.d.v === 3) { store.set('sl-design3', { i: x.d.li, col: x.d.col, items: x.d.items, skin: x.d.skin }); location.href = '/design/'; return; } Object.assign(G, JSON.parse(JSON.stringify(x.d)), { mineId: x.id, on: -1 }); saveG(); location.hash = 'design'; }
    if (d) { store.set('sl-mine', store.get('sl-mine', []).filter(y => y.id !== d.dataset.del)); vMine(); toast('Deleted'); } };
}

// ======================= Skin Lab 2.0: search, saved, keyboard & trackpad skins, help, reviews =======================
const XP = { kb: 50, tp: 5, decal: 30 };   // keyboard-area skin, trackpad (mouse pad) skin, vinyl decal (same numbers as the server's price list)
// Laptop Art: one-colour cut-out shapes (no background) that play with the laptop. Keys stay dc~ for old orders.
const DECALS = [
  ['dc-mickey-wink', 'Mickey peeking', 'peek'], ['dc-pennywise', 'Pennywise peeking', 'peek'], ['dc-stick-push', 'Stick men pushing the trackpad', 'palm'], ['dc-goku-blast', 'Goku Kamehameha', 'palm'],
  ['dc-axe-chase', 'Axe man chases the logo', 'lid'], ['dc-iron-blast', 'Iron Man logo blast', 'lid'], ['dc-heartbeat', 'Heartbeat line', 'palm'], ['dc-mickey-pad', 'Mickey by the trackpad', 'palm'],
  ['dc-minions', 'Minions', 'palm'], ['dc-panda-logo', 'Panda hugs the logo', 'lid']];
const ART = 'Laptop Art';
const DEC = Object.fromEntries(DECALS.map(d => [d[0], d]));
const DKIND = { peek: 'Peeks over an edge', palm: 'Around the trackpad', lid: 'Plays with the lid logo' };
const STYPE = { lap: ['Laptop skin', 'Lid'], kb: ['Keyboard skin', 'Around the keys'], tp: ['Trackpad skin', 'The touchpad'] };
// skin themes for filtering (photo skins)
const SKTAG = { 'ph-black-king-2': 'art', 'ph-warrior-angel': 'heroes', 'ph-rose-gold-marble': 'art', 'ph-silver-butterflies': 'girly', 'ph-blue-neon-shards': 'art', 'ph-galaxy': 'art', 'ph-gojo': 'anime', 'ph-jinx': 'anime', 'ph-tanjiro': 'anime', 'ph-reality': 'anime', 'ph-joker': 'heroes', 'ph-marvel': 'heroes', 'ph-avengers': 'heroes', 'ph-bvs': 'heroes', 'ph-spidey-collage': 'heroes', 'ph-spidey-comics': 'heroes',
  'ph-spidey-scrapbook': 'heroes', 'ph-miles': 'heroes', 'ph-spider-logo': 'heroes', 'ph-batman': 'heroes', 'ph-panther': 'heroes', 'ph-joker-ink': 'heroes', 'ph-porsche93': 'cars', 'ph-amg-red': 'cars',
  'ph-kali': 'code', 'ph-circuit': 'code', 'ph-cute-hacker': 'code', 'ph-code-reaper': 'code', 'ph-coder-bomb': 'code', 'ph-coding': 'code', 'ph-tech-logos': 'code', 'ph-wasd': 'code',
  'ph-pink': 'girly', 'ph-rose': 'girly', 'ph-girlpower': 'girly', 'ph-heart-pink': 'girly', 'ph-heart-fluffy': 'girly', 'ph-butterfly': 'girly', 'ph-panda': 'girly',
  'ph-graffiti': 'street', 'ph-boondocks': 'street', 'ph-stay-focused': 'street', 'ph-peaky': 'street', 'ph-heisenberg': 'street', 'ph-popbomb': 'street', 'ph-starry': 'art', 'ph-mountains': 'art', 'ph-astronaut': 'art', 'ph-waterfall': 'art' };
let SKTAGX = {};
const hasTag = (id, cat) => { const t = SKTAGX[id]; return t ? t.includes(cat) : SKTAG[id] === cat; };
const SKCAT = [['', 'All'], ['heroes', 'Marvel & heroes'], ['anime', 'Anime'], ['code', 'Coding'], ['cars', 'Cars'], ['girly', 'Girly'], ['street', 'Street'], ['art', 'Art & nature']];
const NEWSKIN = new Set(Object.keys(SKTAG).filter(k => !['ph-jinx', 'ph-tanjiro', 'ph-joker', 'ph-marvel', 'ph-avengers', 'ph-bvs', 'ph-pink', 'ph-rose', 'ph-girlpower', 'ph-graffiti', 'ph-boondocks', 'ph-starry'].includes(k)));

// ---------- saved (wishlist): kept on this phone, shareable on purpose ----------
let SAVED = store.get('sl-saved', []) || [];
const isSaved = k => SAVED.includes(k);
function toggleSave(k, el) { SAVED = isSaved(k) ? SAVED.filter(x => x !== k) : [k, ...SAVED].slice(0, 120); store.set('sl-saved', SAVED); buzz();
  document.querySelectorAll(`[data-save="${CSS.escape(k)}"]`).forEach(b => { b.classList.toggle('on', isSaved(k)); b.setAttribute('aria-pressed', isSaved(k)); });
  toast(isSaved(k) ? 'Saved ♥ find it under Saved' : 'Removed from Saved'); savedBadge(); }
const heart = (k, label) => `<button type="button" class="hrt ${isSaved(k) ? 'on' : ''}" data-save="${esc(k)}" aria-pressed="${isSaved(k)}" aria-label="Save ${esc(label)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 7.9 3.6 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.4 0 5.6 3.4 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2Z"/></svg></button>`;
document.addEventListener('click', e => { const b = e.target.closest('[data-save]'); if (!b) return; e.preventDefault(); e.stopPropagation(); toggleSave(b.dataset.save, b); }, true);
function savedBadge() { const b = $('#hd-saved i'); if (b) { b.textContent = SAVED.length; b.hidden = !SAVED.length; } }
// what a saved key / search hit is
function itemOf(k) {
  if (k.startsWith('sk:')) { const s = SKIN[k.slice(3)]; return s && { k, type: 'skin', name: `${s[1]} skin`, img: `skins/${s[0]}-s.${IX}`, price: SKINP.S.price, from: 1, href: '#skin-' + s[0], tag: SKTAG[s[0]] || '', tags: (SKTAGX[s[0]] || (SKTAG[s[0]] ? [SKTAG[s[0]]] : [])), cat: 'Skins' }; }
  if (k.startsWith('in:')) { const x = INS.find(y => y.id === k.slice(3)); return x && { k, type: 'inspo', name: x.alt, img: `inspo/sm/${x.id}.${IX}`, price: 0, href: '#inspo', cat: 'Inspiration' }; }
  if (k.startsWith('dc:')) { const d = DEC[k.slice(3)]; return d && { k, type: 'decal', name: d[1], img: `decals/${d[0]}-r.${IX}`, price: XP.decal, href: '#decal-' + d[0], cat: 'Decals' }; }
  const p = PK[k]; return p && { k, type: 'pack', name: p.nice, img: sh(p.id, 'sheets-xs'), price: p.p5 || p.price, from: !!p.a5, href: '#' + p.id, cat: (CAT[p.cat] || {}).name || '', size: p.size, n: p.items.length, isNew: !!p.new, bg: p.bg };
}
function itemCard(it) { return `<div class="sr"><a class="sri" href="${it.href}" style="--tb:${it.bg || '#151517'}"><img src="${it.img}" alt="" loading="lazy" decoding="async"></a>
  <div class="srm"><a href="${it.href}"><span class="lbl">${esc(it.type === 'pack' ? it.cat : it.cat)}${it.isNew ? ' · New' : ''}${POP.has(it.k) ? ' · Best seller' : ''}</span><b>${esc(it.name)}</b>
  <span>${it.type === 'pack' ? `${it.size === 'XL' ? 'XL centrepiece' : it.size === 'A3' ? `A3 · ${it.n} stickers` : `A5 & A4 · up to ${it.n} stickers`}` : it.type === 'skin' ? 'Laptop · keyboard · trackpad' : 'Laptop Art · cut-out'}</span></a>
  <span class="pr">${it.type === 'inspo' ? 'idea' : `${it.from ? 'from ' : ''}${CUR}${it.price}`}</span></div>${heart(it.k, it.name)}</div>`; }

// ---------- popular (from real orders) + reviews ----------
let POP = new Set(), POPL = [], REV = { reviews: [], count: 0, avg: 0 };
fetch('/api/public/?a=popular').then(r => r.ok ? r.json() : null).then(j => { if (j && j.top) { POPL = j.top.filter(k => PK[k]); POP = new Set(POPL); } }).catch(() => {});
fetch('/api/public/?a=reviews').then(r => r.ok ? r.json() : null).then(j => { if (j && j.reviews) { REV = j; const el = $('#revs'); if (el && !route()) el.outerHTML = reviewsBlock(); } }).catch(() => {});
function reviewsBlock(filterKey) {
  const list = filterKey ? REV.reviews.filter(r => (r.keys || []).includes(filterKey)) : REV.reviews; if (!list.length) return '<div id="revs"></div>';
  const avg = filterKey ? (list.reduce((a, r) => a + r.rating, 0) / list.length).toFixed(1) : REV.avg;
  return `<section class="revs" id="revs"><div class="dh"><span class="lbl">What customers say</span><span class="lbl">★ ${avg} · ${list.length} verified review${list.length > 1 ? 's' : ''}</span></div>
    <div class="rl">${list.slice(0, 12).map(r => `<figure class="rv">${r.photo ? `<img src="${esc(r.photo)}" alt="Customer photo" loading="lazy">` : ''}<span class="st" aria-label="${r.rating} out of 5">${'★'.repeat(r.rating)}<i>${'★'.repeat(5 - r.rating)}</i></span>
      ${r.text ? `<blockquote>${esc(r.text)}</blockquote>` : ''}<figcaption>${esc(r.name)} · <span class="vb">✓ Verified purchase</span><br><small>${esc((r.items || []).slice(0, 2).join(' · '))} · ${new Date(r.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</small></figcaption></figure>`).join('')}</div></section>`; }

// The homepage wheel and 'something nice' answers: the classiest, sleekest skins, mixed across tech, anime, heroes, cars and art
// the homepage wheel: the owner's boldest uploads, mixed cars, tech, anime and heroes (titles here, so the wheel never waits for them to load)
const WHEEL = [['sk-pink-teal-flow-ktl9', 'GT-R Neon Night', 'cars'], ['sk-blue-sky-shadow-qrkg', 'Programming God', 'code'], ['sk-white-silver-collage-k8lz', 'Luffy Manga', 'anime'],
  ['sk-red-mocha-shadow-ii-l6kp', 'The Crowned', 'art'], ['sk-red-black-shadow-z8yg', 'Batman', 'heroes'], ['sk-black-grey-shadow-ver6', 'Legacy F1', 'cars'],
  ['sk-black-blue-shadow-42pz', 'Build Something', 'code'], ['sk-mocha-grey-flow-hr7u', 'Ghost Rider', 'heroes'], ['sk-red-black-night-3tb6', 'Spider-Man Emblem', 'heroes']];
const PREMIUM = [...WHEEL.map(w => w[0]), 'ph-black-king-2', 'ph-coding', 'ph-spidey-comics', 'ph-porsche93', 'ph-gojo', 'ph-warrior-angel', 'ph-blue-neon-shards', 'ph-kali', 'ph-miles', 'ph-amg-red', 'ph-rose-gold-marble', 'ph-circuit', 'ph-panther', 'ph-peaky', 'ph-cute-hacker'];
// ---------- search that understands sentences: 'I want a skin for my MacBook, I'm a tech boy' ----------
const VIBES = [   // [name, words, skin tags, pack categories, skins to put first]
  ['tech', /\b(tech\w*|cod(e|er|ers|ing)|dev(eloper)?s?|program(mer|ming)?|software|engineer\w*|comput\w+|cs|it|hack(er|ing)?|python|java(script)?|js|react|data|cyber\w*|ai|web)\b/, ['code'], ['programmers'], ['ph-coding', 'ph-kali', 'ph-circuit', 'ph-cute-hacker', 'ph-code-reaper']],
  ['gaming', /\b(gam(e|er|ers|ing|es)|ps\d|playstation|xbox|cod|fifa|fc ?2\d|gta|fortnite|pubg|valorant|esports?)\b/, ['code'], ['gaming'], ['ph-wasd']],
  ['anime', /\b(anime|otaku|manga|naruto|itachi|sasuke|goku|gojo|jjk|jujutsu|demon slayer|tanjiro|one piece|luffy|akatsuki)\b/, ['anime'], ['anime'], ['ph-gojo', 'ph-tanjiro', 'ph-jinx']],
  ['heroes', /\b(marvel|super ?heroe?s?|heroe?s?|spider ?-?man|spidey|spider|batman|avengers?|dc|iron ?man|panther|joker|miles)\b/, ['heroes'], ['marvel'], ['ph-spidey-comics', 'ph-miles', 'ph-panther', 'ph-spidey-collage']],
  ['cars', /\b(cars?|petrol ?head|racing|race|bmw|benz|mercedes|porsche|amg|jdm|drift\w*|motor\w*|bikes?)\b/, ['cars'], ['cars', 'moto'], ['ph-porsche93', 'ph-amg-red']],
  ['football', /\b(football|soccer|footy|messi|ronaldo|cr7|barca|barcelona|madrid|chelsea|arsenal|man ?u(nited)?|liverpool|yamal)\b/, [], ['football'], []],
  ['girly', /\b(girl|girls|girly|lady|ladies|female|woman|women|she|her|cute|pink|kawaii|soft|pretty|butterfl\w*)\b/, ['girly'], ['girly'], ['ph-rose-gold-marble', 'ph-silver-butterflies']],
  ['street', /\b(street\w*|hip ?hop|rap(per)?|graffiti|drip|hype|urban|peaky|heisenberg)\b/, ['street'], ['streetwear', 'dark'], ['ph-peaky', 'ph-heisenberg']],
  ['faith', /\b(christian|god|jesus|faith|church|angel|bible|pray\w*)\b/, ['art'], [], ['ph-warrior-angel']],
  ['classy', /\b(class(y|ic)|sleek|premium|luxur\w*|elegan\w*|minimal\w*|clean|simple|professional|business|office|boss|executive|corporate|work|serious|marble|black|dark|chess|king|neat|mature)\b/, ['art'], [], ['ph-black-king-2', 'ph-blue-neon-shards', 'ph-rose-gold-marble', 'ph-warrior-angel']],
  ['nature & space', /\b(nature|space|galaxy|stars?|astronaut|mountains?|waterfall|ocean|sky|planet\w*)\b/, ['art'], [], ['ph-galaxy', 'ph-astronaut', 'ph-mountains', 'ph-waterfall']],
  ['sneakers', /\b(sneakers?|kicks|jordans?|nike|shoes?)\b/, [], ['sneakers'], []]];
const LAPBRANDS = [['MacBook', /\b(mac ?book\w*|macs?|apple|m[1-4] (air|pro))\b/], ['Lenovo', /\b(lenovo|think ?pad|idea ?pad|legion|yoga|thinkbook)\b/], ['HP', /\b(hp|elite ?book|pro ?book|pavilion|victus|omen|envy|spectre|zbook)\b/],
  ['Dell', /\b(dell|xps|latitude|inspiron|vostro|alienware|precision)\b/], ['ASUS', /\b(asus|rog|zenbook|vivobook|tuf)\b/], ['Acer', /\b(acer|nitro|aspire|predator|swift)\b/], ['MSI', /\bmsi\b/], ['Surface', /\b(surface|microsoft)\b/],
  ['Samsung', /\b(samsung|galaxy book)\b/], ['Huawei', /\b(huawei|matebook)\b/], ['Razer', /\brazer\b/]];
function understand(q0) {
  const q = ' ' + String(q0 || '').toLowerCase().replace(/[’']/g, '').replace(/[^\p{L}\p{N}\s-]/gu, ' ') + ' ';
  const lap = (LAPBRANDS.find(([, re]) => re.test(q)) || [])[0] || '', vibes = VIBES.filter(v => v[1].test(q));
  const want = /\b(stickers?|packs?|sheets?)\b/.test(q) ? 'pack' : /\b(skins?|wraps?|covers?|lid|whole laptop|full laptop)\b/.test(q) ? 'skin' : '';
  const sentence = q.trim().split(/\s+/).length >= 4 || /\b(i|im|my|me|want|need|looking|give|something|anything|suggest|recommend|show)\b/.test(q);
  return { lap, vibes, want, sentence, hit: !!(lap || vibes.length || sentence) };
}
let SMART = null;   // the last understood search, for the answer line
function smartItems(q) {
  const u = understand(q); if (!u.hit) return (SMART = null, null);
  const skinOK = s => s[2] === 'photo', out = [], seen = new Set(), add = k => { if (seen.has(k)) return; const x = itemOf(k); if (x) { seen.add(k); out.push(x); } };
  const vibes = u.vibes.length ? u.vibes : [['our best', null, [], [], PREMIUM]];
  if (u.want !== 'pack') { for (const v of vibes) v[4].forEach(id => SKIN[id] && add('sk:' + id));
    for (const v of vibes) SKINS.filter(s => skinOK(s) && v[2].includes(SKTAG[s[0]])).sort((a, b) => (PREMIUM.indexOf(b[0]) >= 0) - (PREMIUM.indexOf(a[0]) >= 0)).forEach(s => add('sk:' + s[0])); }
  if (u.want !== 'skin' || !u.vibes.length) for (const v of vibes) for (const c of v[3]) ((CAT[c] || {}).packs || []).forEach(id => add(id));
  if (u.want !== 'pack' && out.length < 8) PREMIUM.forEach(id => SKIN[id] && add('sk:' + id));
  if (u.lap === 'MacBook' && u.want !== 'pack') DECALS.slice(0, 4).forEach(d => add('dc:' + d[0]));   // Laptop Art plays with the Apple logo
  const names = u.vibes.map(v => v[0]);
  SMART = { lap: u.lap, vibes: names, want: u.want, top: (out.find(x => x.type === 'skin') || {}).k,
    line: `${u.lap ? `For your ${u.lap}` : 'Picked for you'}${names.length ? ` · ${names.join(' + ')} vibe` : ''}: ${u.want === 'pack' ? 'sticker packs' : u.want === 'skin' ? 'skins' : 'skins and stickers'} we think you’ll love${u.lap ? `, cut to your ${u.lap}’s exact size` : ''}.` };
  return out;
}
// ---------- search: every pack and skin, matched on names, categories, characters and themes ----------
const CATKW = { programmers: 'coding code coder developer dev programmer python javascript js html css react node git github linux hacker tech software backend frontend', gaming: 'gamer games playstation ps5 xbox controller fortnite gta cod fifa',
  football: 'soccer footy club barca madrid messi ronaldo premier league', anime: 'manga naruto itachi one piece luffy demon slayer goku dragon ball my hero academia', cartoons: 'cartoon disney kids',
  streetwear: 'street hype drip fashion', quotes: 'quotes motivation vibes words', girly: 'girl girly cute pink aesthetic kawaii', marvel: 'superhero heroes spiderman spider-man avengers batman dc',
  sneakers: 'shoes jordan nike kicks', cars: 'car jdm bmw mercedes racing', moto: 'bike motorbike motorcycle', dark: 'dark grunge skull goth', xl: 'big large centrepiece lid', mix: 'pick and mix assorted' };
const IDX = () => { if (IDX.c && IDX.c.n === D.packs.length) return IDX.c;
  const rows = [...D.packs.filter(p => !p.free).map(p => ({ k: p.id, t: 'pack', text: `${p.nice} ${p.name} ${p.tag || ''} ${(CAT[p.cat] || {}).name || ''} ${p.cat} ${CATKW[p.cat] || ''} ${p.size || ''} ${p.items.map(i => i[0]).join(' ')}`.toLowerCase() })),
    ...SKINS.filter(s => s[2] === 'photo').map(s => ({ k: 'sk:' + s[0], t: 'skin', text: `${s[1]} skin laptop keyboard trackpad touchpad mousepad mouse pad ${SKTAG[s[0]] || ''} ${{ heroes: 'marvel dc spiderman superhero', code: 'coding programmer hacker developer tech', girly: 'pink cute girl', cars: 'car racing', anime: 'anime manga naruto', street: 'streetwear hiphop', art: 'nature art' }[SKTAG[s[0]]] || ''}`.toLowerCase() })),
    ...DECALS.map(d => ({ k: 'dc:' + d[0], t: 'decal', text: `${d[1]} decal vinyl ${d[2]} macbook trackpad logo`.toLowerCase() }))];
  return IDX.c = Object.assign(rows, { n: D.packs.length }); };
const SYN = { soccer: 'football', footy: 'football', coder: 'coding', code: 'coding', programmer: 'programmers', dev: 'coding', python: 'python', spiderman: 'spider', 'spider-man': 'spider', cartoon: 'cartoons', car: 'cars', girl: 'girly', cute: 'girly' };
function searchItems(q) { const plain = searchWords(q), u = understand(q);
  if (!u.lap && !u.sentence && plain.length) return (SMART = null, plain);   // one or two plain words (naruto, messi): exact matches as before
  const sm = smartItems(q); if (!sm) return plain; const ks = new Set(sm.map(x => x.k)); return [...sm, ...plain.filter(x => !ks.has(x.k))]; }
function searchWords(q) { const words = q.toLowerCase().replace(/[^\p{L}\p{N}+#\s-]/gu, ' ').split(/\s+/).filter(Boolean).map(w => SYN[w] || w); if (!words.length) return [];
  return IDX().map(r => { let s = 0; for (const w of words) { const i = r.text.indexOf(w); if (i < 0) return null; s += i === 0 ? 4 : r.text[i - 1] === ' ' ? 3 : 1; } return { r, s: s + (POP.has(r.k) ? 1 : 0) }; })
    .filter(Boolean).sort((a, b) => b.s - a.s).map(x => itemOf(x.r.k)).filter(Boolean); }
let SF = { type: '', cat: '', max: 0, size: '', newOnly: false, sort: 'best' };
function vTestimony(){
  const done = store.get('sl-tst-done', null);
  if (done && done.id) { vTestimonyDone(done.id); return; }
  const saved = store.get('sl-tst', {}) || {};
  app.innerHTML = `<section class="sec tst-page" style="padding-top:14px">
    <div class="crumb"><a href="/">Home</a> / <span>Testimonials</span></div>
    <div class="tst-hero"><span class="journey-k">Share your story</span><h1>Tell us how it <em>stuck.</em></h1>
      <p>Your words help the next student or creator find their look. Stories are read by us first, then approved to appear on the shop.</p></div>
    <div class="tst-page-grid">
      <form class="tst-form" id="tf" novalidate>
        <label class="fl"><span>Your story <i>· required</i></span><textarea id="tq" rows="5" maxlength="900" placeholder="What did you order, and what was it like? The stickers, the print quality, the delivery…"></textarea><small class="lbl" id="tq-n">0 / 900</small></label>
        <label class="fl"><span>Name <i>· required</i></span><input id="tn" maxlength="60" placeholder="The name to show on your story" value="${esc(saved.name || '')}"></label>
        <div class="fl-row">
          <label class="fl"><span>What you do <i>· optional</i></span><input id="tr" maxlength="60" placeholder="e.g. Student, Teacher, Designer, Worker" value="${esc(saved.role || '')}"></label>
          <label class="fl"><span>School or workplace <i>· optional</i></span><input id="tc" maxlength="60" placeholder="e.g. KNUST, my office, freelance" value="${esc(saved.company || '')}"></label>
        </div>
        <div class="fl-row">
          <label class="fl"><span>City or country <i>· optional</i></span><input id="tp" maxlength="80" placeholder="e.g. Accra, Kumasi, Tema" value="${esc(saved.place || '')}"></label>
          <label class="fl"><span>When did you order <i>· optional</i></span><input id="tw" maxlength="40" placeholder="e.g. March 2026" value="${esc(saved.when || '')}"></label>
        </div>
        <label class="fl"><span>Link to your social <i>· optional</i></span><input id="tl" maxlength="300" placeholder="https://instagram.com/yourname (or TikTok, X, LinkedIn)"><small class="lbl">Add a link to your Instagram, TikTok or LinkedIn if you would like the shop to tag you.</small></label>
        <label class="ck"><input type="checkbox" id="tok"><span>I am happy for Skin Lab to show this story with my name and these details on the shop.</span></label>
        <button type="submit" class="tst-submit">Submit my review</button>
        <p class="lbl tst-note">One review per person. We read every story and, once approved, it appears on the shop.</p>
        <p class="err" id="terr" role="alert"></p>
      </form>
      <aside class="tst-side">
        <h3>What makes a good story</h3>
        <ul><li>What you ordered and how it looked in person</li><li>How the print and the stickers held up</li><li>How delivery or pickup went</li><li>One honest line to the next customer</li></ul>
        <a class="b3" href="/#testimonials">See what others said →</a>
      </aside>
    </div></section>`;
  const q = $('#tq'), n = $('#tn'), err = $('#terr');
  q.oninput = () => { const e = $('#tq-n'); if (e) e.textContent = q.value.length + ' / 900'; };
  $('#tf').onsubmit = async e => {
    e.preventDefault(); err.textContent = '';
    const quote = q.value.trim(), name = n.value.trim();
    if (quote.length < 12) { err.textContent = 'Tell us a little more — at least 12 characters.'; q.focus(); return; }
    if (!name) { err.textContent = 'Please add your name.'; n.focus(); return; }
    if (!$('#tok').checked) { err.textContent = 'Please tick the box so we can show your story.'; return; }
    const links = [$('#tl').value.trim()].filter(Boolean);
    store.set('sl-tst', { name, role: $('#tr').value.trim(), company: $('#tc').value.trim(), place: $('#tp').value.trim(), when: $('#tw').value.trim() });
    const btn = $('#tf .tst-submit'); btn.disabled = true; btn.textContent = 'Sending…';
    try {
      const r = await fetch('/api/testimony/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ quote, name, role: $('#tr').value.trim(), company: $('#tc').value.trim(), place: $('#tp').value.trim(), when: $('#tw').value.trim(), links }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Could not send your story');
      store.set('sl-tst-done', { id: j.id, at: Date.now() });
      vTestimonyDone(j.id);
    } catch (x) { err.textContent = x.message; btn.disabled = false; btn.textContent = 'Submit my review'; }
  };
}
function vTestimonyDone(id){
  app.innerHTML = '<section class="sec tst-page"><div class="tst-done"><div class="tst-tick"><svg viewBox="0 0 52 52" aria-hidden="true"><circle class="tst-tick-c" cx="26" cy="26" r="24" fill="none"/><path class="tst-tick-p" fill="none" d="M14 27l8 8 16-17"/></svg></div><p class="tst-done-k">Submitted</p><p class="tst-done-sub">Thank you. We read every story, and once it is approved it will appear on the shop.</p><p class="tst-done-ref">Ref ' + esc(id) + '</p><a class="sl-cf-cta" href="/">Back to the shop</a></div></section>';
  // leave them here for a moment so the tick can play, then home
  const justPaid = !document.referrer || document.referrer.indexOf('/testimony') >= 0;
  if (justPaid) setTimeout(() => { try { location.href = '/'; } catch (e) {} }, 2600);
}
function vSearch(q0) {
  const recent = store.get('sl-recent', []) || [];
  app.innerHTML = `<section class="sec" style="padding-top:14px"><div class="crumb"><a href="#">Shop</a> / <span>Search</span></div>
    <label class="sbig"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><input id="sq" type="search" enterkeyhint="search" placeholder="Try: a skin for my MacBook, I’m a tech guy" value="${esc(q0 || '')}" aria-label="Search stickers, skins and decals" autocomplete="off"></label>
    <div class="sbar"><button type="button" class="chip" id="sfo" aria-expanded="false" aria-controls="sfp">Filters<span class="ct" id="sfn"></span></button>
      <label class="ssort"><span class="lbl">Sort</span><select id="sso" aria-label="Sort results"><option value="best">Best match</option><option value="pop">Most popular</option><option value="new">Newest first</option><option value="lo">Lowest price</option><option value="hi">Highest price</option><option value="az">A to Z</option></select></label></div>
    <div class="sfp" id="sfp" hidden role="region" aria-label="Filters">
      <div class="lbl">Product</div><div class="hs" id="sft">${[['', 'Everything'], ['pack', 'Sticker packs'], ['skin', 'Skins'], ['decal', ART]].map(([k, n]) => `<button type="button" class="chip" data-v="${k}">${n}</button>`).join('')}</div>
      <div class="lbl">Category</div><div class="hs" id="sfc"><button type="button" class="chip" data-v="">All</button>${D.cats.filter(c => !c.free).map(c => `<button type="button" class="chip" data-v="${esc(c.name)}">${esc(c.name)}</button>`).join('')}</div>
      <div class="lbl">Sheet size</div><div class="hs" id="sfz">${[['', 'Any'], ['A4', 'A5 & A4 packs'], ['A3', 'A3 pick & mix'], ['XL', 'XL centrepiece']].map(([k, n]) => `<button type="button" class="chip" data-v="${k}">${n}</button>`).join('')}</div>
      <div class="lbl">Price</div><div class="hs" id="sfm">${[[0, 'Any price'], [30, `Up to ${CUR}30`], [60, `Up to ${CUR}60`], [90, `Up to ${CUR}90`]].map(([k, n]) => `<button type="button" class="chip" data-v="${k}">${n}</button>`).join('')}</div>
      <label class="ck2"><input type="checkbox" id="sfnw"> New arrivals only</label><button type="button" class="btn o" id="sfr">Clear filters</button></div>
    <div id="srec"></div><div class="sres" id="sres" aria-live="polite"></div></section>${footer}`;
  const inp = $('#sq'), draw = () => {
    { const sfcEl = $('#sfc'); if (sfcEl) { const packChips = D.cats.filter(c => !c.free).map(c => `<button type="button" class="chip" data-v="${esc(c.name)}">${esc(c.name)}</button>`).join(''); const skinChips = skinThemes().map(([k, n]) => `<button type="button" class="chip" data-v="skin:${esc(k)}">${esc(n)}</button>`).join(''); sfcEl.innerHTML = '<button type="button" class="chip" data-v="">All</button>' + (SF.type === 'pack' ? packChips : SF.type === 'skin' ? skinChips : SF.type === 'decal' ? '<button type="button" class="chip" data-v="Decals">Decals</button>' : packChips + skinChips); } }
    const q = inp.value.trim(); let res = q ? searchItems(q) : [...D.packs.filter(p => !p.free).map(p => itemOf(p.id)), ...SKINS.filter(s => s[2] === 'photo').map(s => itemOf('sk:' + s[0])), ...DECALS.map(d => itemOf('dc:' + d[0]))].filter(Boolean);
    if (SF.type) res = res.filter(x => x.type === SF.type); if (SF.cat) res = SF.cat.startsWith('skin:') ? res.filter(x => x.type === 'skin' && (x.tags || []).includes(SF.cat.slice(5))) : res.filter(x => x.cat === SF.cat); if (SF.max) res = res.filter(x => x.price <= SF.max);
    if (SF.size) res = res.filter(x => x.type === 'pack' && (SF.size === 'A4' ? !['A3', 'XL'].includes(x.size) : x.size === SF.size)); if (SF.newOnly) res = res.filter(x => x.isNew || (x.type === 'skin' && NEWSKIN.has(x.k.slice(3))) || x.type === 'decal');
    const sorters = { pop: (a, b) => (POP.has(b.k) - POP.has(a.k)) || (POPL.indexOf(a.k) - POPL.indexOf(b.k)), new: (a, b) => (b.isNew || 0) - (a.isNew || 0) || (b.type === 'decal') - (a.type === 'decal'), lo: (a, b) => a.price - b.price, hi: (a, b) => b.price - a.price, az: (a, b) => a.name.localeCompare(b.name) };
    if (sorters[SF.sort]) res = [...res].sort(sorters[SF.sort]);
    const nf = [SF.type, SF.cat, SF.max, SF.size, SF.newOnly].filter(Boolean).length; $('#sfn').textContent = nf ? nf : '';
    ['sft', 'sfc', 'sfz', 'sfm'].forEach((id, i) => { const v = String([SF.type, SF.cat, SF.size, SF.max || 0][i]); $('#' + id).querySelectorAll('.chip').forEach(c => { const on = c.dataset.v === v || (c.dataset.v === '' && !v) || (id === 'sfm' && c.dataset.v === v); c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); }); });
    $('#srec').innerHTML = !q && recent.length ? `<div class="rec"><span class="lbl">Recent searches</span>${recent.map(r => `<button type="button" class="chip" data-q="${esc(r)}">${esc(r)}</button>`).join('')}<button type="button" class="lnk" id="srx">Clear history</button></div>` : '';
    $('#sres').innerHTML = res.length ? `${q && SMART ? `<div class="sm-ans"><b>${esc(SMART.line)}</b>${SMART.top ? `<a class="btn y" href="/design/?skin=${encodeURIComponent(SMART.top.slice(3))}">See the top pick on ${SMART.lap ? 'my ' + esc(SMART.lap) : 'my laptop'} in 3D</a>` : ''}</div>` : ''}<p class="lbl" style="margin:10px 0">${res.length} result${res.length > 1 ? 's' : ''}${q ? ` for “${esc(q)}”` : ''}</p><div class="pgrid">${res.slice(0, 120).map(x => { const pr = prodOfItem(x); return pr ? prodCard(pr) : itemCard(x); }).join('')}</div>`
      : `<div class="none"><b>No matching stickers found.</b><p>Try another word, or one of these:</p><div class="hs">${['anime', 'football', 'coding', 'gaming', 'girly', 'cars', 'marvel'].map(w => `<button type="button" class="chip" data-q="${w}">${w}</button>`).join('')}</div>
        <p style="margin-top:12px">Can't find it? <a href="#" id="s-own">Send us your idea</a> and we'll make it.</p></div>`;
    if ($('#srx')) $('#srx').onclick = () => { store.set('sl-recent', []); recent.length = 0; draw(); };
    if ($('#s-own')) $('#s-own').onclick = e => { e.preventDefault(); openInspo(); $('#i-idea').value = q; };
  };
  let t = 0; inp.oninput = () => { clearTimeout(t); t = setTimeout(() => { history.replaceState(null, '', '#search' + (inp.value.trim() ? '=' + encodeURIComponent(inp.value.trim()) : '')); draw(); }, 120); };
  const remember = () => { const q = inp.value.trim(); if (q.length < 2) return; const r = [q, ...(store.get('sl-recent', []) || []).filter(x => x.toLowerCase() !== q.toLowerCase())].slice(0, 8); store.set('sl-recent', r); };
  inp.onkeydown = e => { if (e.key === 'Enter') { remember(); inp.blur(); } };
  app.addEventListener('click', e => { const c = e.target.closest('[data-q]'); if (c) { inp.value = c.dataset.q; remember(); draw(); return; } if (e.target.closest('.sr a')) remember(); });
  $('#sfo').onclick = () => { const p = $('#sfp'); p.hidden = !p.hidden; $('#sfo').setAttribute('aria-expanded', !p.hidden); };
  const pick = (id, key, num) => $('#' + id).onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; SF[key] = num ? +b.dataset.v : b.dataset.v; draw(); };
  $('#sft').onclick = e => { const bb = e.target.closest('[data-v]'); if (!bb) return; SF.type = bb.dataset.v; SF.cat = ''; draw(); }; pick('sfc', 'cat'); pick('sfz', 'size'); pick('sfm', 'max', 1);
  $('#sfnw').checked = SF.newOnly; $('#sfnw').onchange = e => { SF.newOnly = e.target.checked; draw(); };
  $('#sso').value = SF.sort; $('#sso').onchange = e => { SF.sort = e.target.value; draw(); };
  $('#sfr').onclick = () => { SF = { type: '', cat: '', max: 0, size: '', newOnly: false, sort: SF.sort }; $('#sfnw').checked = false; draw(); };
  draw(); if (!q0) setTimeout(() => inp.focus(), 60);
}

// ---------- saved list ----------
// ---------- Build your own pack: every sticker as a single, by category; tap to add, they print on the customer's own sheet ----------
const pickAll = () => { const seen = new Set(), out = []; for (const c of D.cats) { if (c.id === 'xl' || c.id === 'mix') continue; for (const id of c.packs) { const p = PK[id]; if (!p || p.free) continue;
  for (const it of p.items) { const code = it[0]; if (seen.has(code) || isFree(code) || !CODE[code]) continue; seen.add(code); out.push({ code, p, it, cat: c.id }); } } } return out; };
let PICKF = 'all', PICKQ = '', PICKIO = null, PICKSIZE = store.get('sl-picksize', 'A4');
function vStickers(cat) {
  const all = pickAll(), cats = D.cats.filter(c => all.some(x => x.cat === c.id)); if (cat && cats.some(c => c.id === cat)) PICKF = cat;
  app.innerHTML = `<section class="sec pk-page" style="padding-top:14px"><div class="crumb"><a href="#">Shop</a> / <span>Build your own pack</span></div>
    <div class="pk-hero"><h1>Build your <em>own pack.</em></h1><p>Tap any sticker to add it. We print your picks together on your own named sheet. ${CUR}${PRICE} each, from ${CUR}${MIN_SINGLES} an order.</p></div>
    <div class="pk-bar" id="pk-bar"><label class="pk-q"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><input id="pk-q" placeholder="Search ${all.length.toLocaleString()} stickers… e.g. Python, Messi, Naruto" value="${esc(PICKQ)}" autocomplete="off" enterkeyhint="search"></label>
      <div class="pk-chips" id="pk-chips" role="tablist"><button type="button" data-f="all" class="${PICKF === 'all' ? 'on' : ''}">All <i>${all.length}</i></button>${cats.map(c => `<button type="button" data-f="${c.id}" class="${PICKF === c.id ? 'on' : ''}">${esc(c.name)} <i>${all.filter(x => x.cat === c.id).length}</i></button>`).join('')}</div>
      <div class="pk-st" id="pk-st"></div></div>
    <div class="pk-grid" id="pk-grid"></div><div id="pk-end" aria-hidden="true"></div></section>${footer}`;
  const grid = $('#pk-grid');
  const draw = () => {
    const words = PICKQ.toLowerCase().split(/\s+/).filter(Boolean), hits = words.length ? new Set(searchItems(PICKQ).filter(x => x.type === 'pack').map(x => x.k)) : null;
    const list = all.filter(x => (PICKF === 'all' || x.cat === PICKF) && (!words.length || hits.has(x.p.id) || words.every(w => `${x.code} ${x.p.nice} ${(CAT[x.cat] || {}).name || ''} ${x.p.tag || ''}`.toLowerCase().includes(w))));
    if (PICKIO) PICKIO.disconnect(); grid.innerHTML = ''; let n = 0;
    if (!list.length) { grid.innerHTML = `<div class="pc-empty"><b>No stickers for “${esc(PICKQ)}”</b><span>Try another word, or <a href="#" data-idea="1">ask us to make it</a>.</span></div>`; return; }
    const more = () => { grid.insertAdjacentHTML('beforeend', list.slice(n, n + 60).map(x => `<button type="button" class="pk-t ${cart[x.code] ? 'on' : ''}" data-pk="${x.code}" aria-pressed="${!!cart[x.code]}" aria-label="${esc(x.p.nice)} sticker ${x.code}">${spr(x.p, x.it, innerWidth >= 1000 ? 150 : innerWidth >= 600 ? 124 : 96)}<small>${x.code}</small><b class="pk-ok" aria-hidden="true">✓</b></button>`).join('')); n += 60; };
    more(); const end = $('#pk-end');
    if (n < list.length && 'IntersectionObserver' in window) { PICKIO = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { more(); if (n >= list.length) PICKIO.disconnect(); else { PICKIO.unobserve(end); PICKIO.observe(end); } } }, { rootMargin: '1200px 0px' }); PICKIO.observe(end); }
    else while (n < list.length) more();
  };
  const stat = () => { const ns = nSingles(), el = $('#pk-st'); if (!el) return;
    if (!ns) { el.innerHTML = '<span class="pk-hint">Tap stickers to start your sheet</span>'; pkFloatHide(); return; }
    const sub = ns * PRICE, short = Math.max(0, MIN_SINGLES - singlesSub()), need = Math.ceil(short / PRICE);
    el.innerHTML = '<span class="pk-progress"><b>' + ns + '</b> picked · ' + CUR + sub + '</span>';
    pkFloat(ns, sub, short, need);
  };
  const SHEETS = { A4: [1, 1.414], A3: [1, 1.414], A5: [1, 1.414] };
  let pkOpen = false;
  const pkFloat = (ns, sub, short, need) => {
    let w = document.getElementById('pkFloat');
    if (!w) {
      w = document.createElement('div'); w.id = 'pkFloat'; w.className = 'pkf' + (pkOpen ? ' open' : '');
      w.innerHTML = '<div class="pkf-card"><div class="pkf-grip" title="Hold to move"><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="pkf-body"><div class="pkf-sheet" id="pkf-sheet"></div><div class="pkf-meta"><b id="pkf-n">0</b><span>stickers</span></div><div class="pkf-x"><div class="pkf-row"><label class="pkf-size"><span>Sheet</span><select id="pkf-size"></select></label><button type="button" class="pkf-btn" id="pkf-cart">Cart</button><button type="button" class="pkf-btn" id="pkf-clear">Remove all</button><a class="pkf-btn y" id="pkf-lap" href="#">Design on laptop →</a></div></div></div></div>';
      document.body.appendChild(w);
      const grip = w.querySelector('.pkf-grip');
      let drag = null;
      grip.addEventListener('pointerdown', e => { e.preventDefault(); grip.setPointerCapture(e.pointerId); const r = w.getBoundingClientRect(); drag = { x: e.clientX, y: e.clientY, l: r.left, t: r.top }; w.classList.add('dragging'); });
      grip.addEventListener('pointermove', e => { if (!drag) return; w.style.left = Math.max(6, Math.min(innerWidth - w.offsetWidth - 6, drag.l + e.clientX - drag.x)) + 'px'; w.style.top = Math.max(60, Math.min(innerHeight - w.offsetHeight - 6, drag.t + e.clientY - drag.y)) + 'px'; w.style.right = 'auto'; w.style.bottom = 'auto'; });
      const endDrag = () => { drag = null; w.classList.remove('dragging'); try { sessionStorage.setItem('sl-pkf', JSON.stringify({ l: w.style.left, t: w.style.top })); } catch (e) {} };
      grip.addEventListener('pointerup', endDrag); grip.addEventListener('pointercancel', endDrag);
      w.addEventListener('click', e => { if (e.target.closest('.pkf-grip') || e.target.closest('button') || e.target.closest('a') || e.target.closest('select')) return; pkOpen = !pkOpen; w.classList.toggle('open', pkOpen); });
      try { const p = JSON.parse(sessionStorage.getItem('sl-pkf') || 'null'); if (p && p.l && p.t) { w.style.left = p.l; w.style.top = p.t; w.style.right = 'auto'; w.style.bottom = 'auto'; } } catch (e) {}
    }
    const sizes = [['A4', 'A4 · 210×297'], ['A3', 'A3 · 297×420'], ['A5', 'A5 · 148×210']];
    const sel = w.querySelector('#pkf-size');
    if (sel.options.length !== sizes.length) sel.innerHTML = sizes.map(([k, n]) => '<option value="' + k + '">' + n + '</option>').join('');
    if (sel.value !== PICKSIZE) sel.value = PICKSIZE;
    sel.onchange = () => { PICKSIZE = sel.value; try { store.set('sl-picksize', PICKSIZE); } catch (e) {} stat(); };
    const picked = Object.keys(cart).filter(c => CODE[c]);
    const maxShow = PICKSIZE === 'A5' ? 8 : PICKSIZE === 'A3' ? 20 : 14;
    const sheetEl = w.querySelector('#pkf-sheet');
    sheetEl.className = 'pkf-sheet sz-' + PICKSIZE.toLowerCase();
    sheetEl.innerHTML = picked.slice(0, maxShow).map(c => { const en = CODE[c]; return '<span class="pkf-st">' + spr(en.p, en.it, 56) + '</span>'; }).join('') + (ns > maxShow ? '<span class="pkf-more">+' + (ns - maxShow) + '</span>' : '');
    w.querySelector('#pkf-n').textContent = ns;
    w.querySelector('#pkf-cart').onclick = () => { location.hash = '#cart'; };
    { const clr = w.querySelector('#pkf-clear'); if (clr) clr.onclick = () => { Object.keys(cart).forEach(c => { if (CODE[c]) delete cart[c]; }); saveCart(); updBar(); stat(); document.querySelectorAll('#pk-grid .pk-t.on').forEach(t => { t.classList.remove('on'); t.setAttribute('aria-pressed', 'false'); }); }; }
    const lap = w.querySelector('#pkf-lap');
    lap.href = '/design/?stickers=' + encodeURIComponent(picked.join(',')) + '&sheet=' + encodeURIComponent(PICKSIZE);
    lap.textContent = short > 0 && !nPacks() ? 'Design on laptop →' : 'Design on laptop →';
    w.classList.add('has');
    const needEl = w.querySelector('.pkf-need');
    if (needEl) needEl.remove();
    if (short > 0 && !nPacks()) { const s = document.createElement('span'); s.className = 'pkf-need'; s.textContent = 'Add ' + need + ' more to order'; w.querySelector('.pkf-meta').appendChild(s); }
  };
  const pkFloatHide = () => { const w = document.getElementById('pkFloat'); if (w) w.remove(); };
  draw(); stat();
  grid.onclick = e => { const t = e.target.closest('[data-pk]'); if (!t) return; const c = t.dataset.pk; toggle(c); const on = !!cart[c]; t.classList.toggle('on', on); t.setAttribute('aria-pressed', on); if (on) { t.classList.remove('pop'); void t.offsetWidth; t.classList.add('pop'); } stat(); };
  $('#pk-chips').onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; PICKF = b.dataset.f; $('#pk-chips').querySelectorAll('[data-f]').forEach(x => x.classList.toggle('on', x === b)); history.replaceState(null, '', PICKF === 'all' ? '#stickers' : '#stickers=' + PICKF); draw(); const top = $('#pk-bar').getBoundingClientRect().top + scrollY - 70; if (scrollY > top) scrollTo(0, top); };
  let qt; $('#pk-q').oninput = e => { clearTimeout(qt); qt = setTimeout(() => { PICKQ = e.target.value.trim(); draw(); }, 180); };
  const ch = $('#pk-chips .on'); if (ch) ch.scrollIntoView({ inline: 'center', block: 'nearest' });
}
function vAccount() {
  const ds = cleanDesigns(), nSv = SAVED.filter(k => itemOf(k)).length, nOrd = (store.get('sl-orders', []) || []).length;
  const spent = (store.get('sl-orders', []) || []).reduce((a, o) => a + (+o.total || +o.amount || 0), 0);
  const name = store.get('sl-name', '') || 'Guest user';
  app.innerHTML = `<section class="sec" style="padding-top:14px"><div class="crumb"><a href="#">Shop</a> / <span>Account</span></div>
    <div class="acc-hero"><span class="acc-av">${esc((name[0] || 'G').toUpperCase())}</span><div><b>${esc(name)}</b><span class="lbl">Guest profile · on this device</span></div></div>
    <div class="acc-grid" style="grid-template-columns:1fr 1fr"><div class="acc-card" style="cursor:default"><span class="acc-ic">₵</span><div><b>GH₵${spent.toFixed(2)} spent</b><span class="lbl">${nOrd} order${nOrd === 1 ? '' : 's'} on this device</span></div></div><a class="acc-card" href="#v-mine"><span class="acc-ic">Σ</span><div><b>Your money, tracked</b><span class="lbl">auto + hand-added, always in sync</span></div><span class="acc-go">→</span></a></div>
    <div class="acc-grid">
      <a class="acc-card" href="#saved"><span class="acc-ic">♥</span><div><b>Saved / favourites</b><span class="lbl">${nSv ? nSv + ' item' + (nSv > 1 ? 's' : '') + ' saved' : 'Nothing saved yet'}</span></div><span class="acc-go">→</span></a>
      <a class="acc-card" href="#v-${'mine'}"><span class="acc-ic">▤</span><div><b>My designs</b><span class="lbl">${ds.length ? ds.length + ' saved design' + (ds.length > 1 ? 's' : '') : 'No designs yet'}</span></div><span class="acc-go">→</span></a>
      <a class="acc-card" href="#help"><span class="acc-ic">?</span><div><b>Help &amp; track order</b><span class="lbl">FAQs, care guide, order status</span></div><span class="acc-go">→</span></a>
      <a class="acc-card" href="/contact/"><span class="acc-ic">✆</span><div><b>Contact us</b><span class="lbl">WhatsApp ${'050 881 8758'} · custom orders</span></div><span class="acc-go">→</span></a>
    </div>
    <p class="lbl" style="margin-top:18px;text-align:center">No sign-in needed — your cart, saves and designs live on this phone.</p>
  </section>${footer}`;
}

function vSaved(shared) {
  const keys = shared ? shared.split(',').map(decodeURIComponent).filter(k => itemOf(k)) : SAVED.filter(k => itemOf(k));
  app.innerHTML = `<section class="sec" style="padding-top:14px"><div class="crumb"><a href="#">Shop</a> / <span>${shared ? 'Shared list' : 'Saved'}</span></div>
    <div class="sech"><div><h2>${shared ? 'A friend’s <em>picks</em>' : 'Saved <em>♥</em>'}</h2><p class="sub">${shared ? 'Someone shared these with you. Save the ones you like.' : 'Everything you hearted, kept on this phone.'}</p></div></div>
    ${keys.length ? `<div class="srl">${keys.map(k => itemCard(itemOf(k))).join('')}</div>
      <div class="two" style="margin-top:14px">${shared ? `<button type="button" class="btn y" id="sv-all">Save all ${keys.length}</button>` : `<button type="button" class="btn o" id="sv-share">Share my list</button><button type="button" class="btn o" id="sv-clear">Clear list</button>`}</div>`
      : `<div class="none"><b>Nothing saved yet.</b><p>Tap the ♥ on any pack, skin or Laptop Art to keep it here.</p><a class="btn y" href="#search">Browse everything</a></div>`}</section>${footer}`;
  if ($('#sv-all')) $('#sv-all').onclick = () => { SAVED = [...new Set([...keys, ...SAVED])].slice(0, 120); store.set('sl-saved', SAVED); savedBadge(); toast('Saved to your list'); location.hash = 'saved'; };
  if ($('#sv-share')) $('#sv-share').onclick = async () => { const u = `${location.origin}/#saved=${keys.map(encodeURIComponent).join(',')}`;
    try { if (navigator.share) await navigator.share({ title: 'My Skin Lab picks', url: u }); else { await navigator.clipboard.writeText(u); toast('Link copied'); } } catch (e) {} };
  if ($('#sv-clear')) $('#sv-clear').onclick = () => { if (!confirm('Clear your saved list?')) return; SAVED = []; store.set('sl-saved', SAVED); savedBadge(); vSaved(); };
}

// ---------- skins: laptop · keyboard · trackpad ----------
let SKT = (s => s === 'ms' ? 'tp' : s)(store.get('sl-sktype', 'lap')), SKC = '';
const mockCache = {};   // keyboard deck and trackpad previews, drawn on the phone
// skins with a real photo of the keyboard / trackpad version: shown instead of the drawn preview
const REALMOCK = { 'ph-gojo': ['kb', 'tp'] };
function skinMock(id, type, w) {   // the design shown on a keyboard deck or on the trackpad, drawn on the phone
  if ((REALMOCK[id] || []).includes(type)) return Promise.resolve(`skins/${id}-${type}${w <= 400 ? '-s' : ''}.${IX}`);
  const key = id + type + w; if (mockCache[key]) return Promise.resolve(mockCache[key]);
  return new Promise(ok => { const im = new Image(); im.onload = () => {
    const h = Math.round(w * 2 / 3), c = Object.assign(document.createElement('canvas'), { width: w * 2, height: h * 2 }), g = c.getContext('2d'); g.scale(2, 2);
    g.fillStyle = '#141416'; g.fillRect(0, 0, w, h);
    const cover = (x, y, ww, hh) => { const k = Math.max(ww / im.width, hh / im.height); g.drawImage(im, x + (ww - im.width * k) / 2, y + (hh - im.height * k) / 2, im.width * k, im.height * k); };
    const rr = (x, y, ww, hh, r) => { g.beginPath(); g.roundRect(x, y, ww, hh, r); };
    if (type === 'kb') {   // laptop keyboard deck: skin around the keys and on the palm rest
      const x = w * .06, y = h * .1, W = w * .88, H = h * .8; g.save(); rr(x, y, W, H, 12); g.clip(); cover(x, y, W, H); g.restore();
      const kx = x + W * .07, ky = y + H * .07, kw = W * .86, kh = H * .48, cols = 14, rows = 5; g.fillStyle = 'rgba(10,10,12,.92)';
      for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) { const cw = kw / cols, ch = kh / rows; rr(kx + i * cw + 1.5, ky + r * ch + 1.5, cw - 3, ch - 3, 2.5); g.fill(); }
      g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.2; rr(x + W * .34, y + H * .64, W * .32, H * .3, 6); g.stroke();
    } else if (type === 'tp') {   // the trackpad (mouse pad) on the laptop, with the keys above it
      const x = w * .04, y = h * .06, W = w * .92, H = h * .88; g.fillStyle = '#c9cacd'; rr(x, y, W, H, 12); g.fill();
      const kx = x + W * .07, ky = y + H * .05, kw = W * .86, kh = H * .4, cols = 14, rows = 4; g.fillStyle = '#1b1b1e';
      for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) { const cw = kw / cols, ch = kh / rows; rr(kx + i * cw + 1.5, ky + r * ch + 1.5, cw - 3, ch - 3, 2.5); g.fill(); }
      const tx = x + W * .3, ty = y + H * .52, tw = W * .4, th = H * .42; g.save(); rr(tx, ty, tw, th, 8); g.clip(); cover(tx, ty, tw, th); g.restore();
      g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1.2; rr(tx, ty, tw, th, 8); g.stroke();
    } else cover(0, 0, w, h);
    ok(mockCache[key] = c.toDataURL('image/jpeg', .86)); }; im.onerror = () => { if (IX === 'webp') { ok(''); return; } const f = new Image(); f.onload = () => ok(mockCache[key] = c.toDataURL('image/jpeg', .86)); f.onerror = () => ok(''); f.src = `skins/${id}-s.webp`; }; im.src = `skins/${id}-s.${IX}`; }); }
function skinsGrid() {
  const photos = SKINS.filter(s => s[2] === 'photo' && (!SKC || hasTag(s[0], SKC))), pr = SKT === 'lap' ? `from ${CUR}${SKINP.S.price}` : `${CUR}${XP[SKT]}`;
  return `<div class="seg sktype" id="sktype" role="tablist" aria-label="Skin type">${Object.entries(STYPE).map(([k, [n, s]]) => `<button type="button" role="tab" aria-selected="${k === SKT}" class="${k === SKT ? 'on' : ''}" data-t="${k}"><b>${n.replace(' skin', '')}</b><small>${k === 'lap' ? `${CUR}${SKINP.S.price}–${SKINP.C.price}` : CUR + XP[k]}</small></button>`).join('')}</div>
    ${SKT === 'lap' ? `<div class="skp">${Object.values(SKINP).map(t => `<span><b>${t.name}</b><small>${t.fit}</small><i>${CUR}${t.price}</i></span>`).join('')}</div>` : `<p class="sub" style="margin:4px 0 10px">${SKT === 'kb' ? 'Wraps the keyboard area and palm rest of your laptop, cut around the keys and trackpad.' : 'Covers the trackpad (the mouse pad below your keyboard). It still clicks and swipes as normal. Tell us your laptop model and we cut it to fit.'} ${CUR}${XP[SKT]} each.</p>`}
    <div class="hs" id="skcat" style="margin-bottom:10px">${SKCAT.map(([k, n]) => `<button type="button" class="chip ${k === SKC ? 'on' : ''}" data-c="${k}" aria-pressed="${k === SKC}">${n}</button>`).join('')}</div>
    <div class="cats skins">${photos.map((s, i) => `<a class="catc" href="#" data-skin="${s[0]}"><div class="table sk" style="aspect-ratio:3/2;background:#111">${SKT === 'lap' ? `<img src="skins/${s[0]}-s.${IX}" alt="${esc(s[1])} laptop skin" loading="lazy" decoding="async" style="width:100%;height:100%;object-fit:cover">` : `<img data-mock="${s[0]}" alt="${esc(s[1])} ${STYPE[SKT][0].toLowerCase()}" style="width:100%;height:100%;object-fit:cover">`}${NEWSKIN.has(s[0]) ? '<span class="newb">New</span>' : ''}${heart('sk:' + s[0], s[1] + ' skin')}</div>
      <div class="cmeta"><span class="no">${String(i + 1).padStart(2, '0')}</span><b>${esc(s[1])}</b><span>${pr}${SKT === 'lap' ? ' · S · M · L · Custom' : ''}</span></div></a>`).join('')}
    <a class="catc" href="#" data-ownskin="1"><div class="table" style="aspect-ratio:3/2;background:#0a0a0a;display:grid;place-items:center;border:1px dashed var(--line2)"><span style="font-size:30px">＋</span></div>
    <div class="cmeta"><span class="no">${String(photos.length + 1).padStart(2, '0')}</span><b>Your own picture</b><span>Send it on WhatsApp</span></div></a></div>`;
}
function wireSkins(root) {
  root.querySelectorAll('[data-mock]').forEach(im => skinMock(im.dataset.mock, SKT, 330).then(u => { if (u) im.src = u; }));
  root.querySelectorAll('[data-skin]').forEach(a => a.onclick = e => { if (e.target.closest('[data-save]')) return; e.preventDefault(); skinSheet(a.dataset.skin); });
  const own = root.querySelector('[data-ownskin]'); if (own) own.onclick = e => { e.preventDefault(); openInspo(); $('#i-idea').value = `A ${STYPE[SKT][0].toLowerCase()} with my own picture`; };
  const re = () => { root.innerHTML = skinsGrid(); wireSkins(root); };
  const st = root.querySelector('#sktype'); if (st) st.onclick = e => { const b = e.target.closest('[data-t]'); if (b) { SKT = b.dataset.t; store.set('sl-sktype', SKT); re(); } };
  const sc = root.querySelector('#skcat'); if (sc) sc.onclick = e => { const b = e.target.closest('[data-c]'); if (b) { SKC = b.dataset.c; re(); } };
}
function skinSheet(id, type) {   // product page for one skin design, in a sheet
  const sk = SKIN[id]; if (!sk) return; seen('sk:' + id); let t = type || SKT; const lap = myLap(), z = mySkinZ();
  let box = $('#sks'); if (!box) { box = document.createElement('div'); box.id = 'sks'; box.className = 'sheet'; document.body.appendChild(box); box.addEventListener('click', e => { if (e.target === box) box.hidden = true; }); }
  const key = () => t === 'lap' ? `skin~${id}~${z}` : `${t}~${id}`, price = () => t === 'lap' ? SKINP[z].price : XP[t];
  const draw = () => { sheetIn(box, `${sk[1]} skin`).innerHTML = `<div class="grab"></div><h3>${esc(STYPE[t][0])} <button type="button" class="chip" id="skx">Close</button></h3>
    <div class="skview">${t === 'lap' ? `<img class="skimg" src="skins/${id}.${IX}" alt="${esc(sk[1])} laptop skin">` : `<img class="skimg" id="skmk" alt="${esc(sk[1])} ${STYPE[t][0].toLowerCase()} preview">`}${heart('sk:' + id, sk[1] + ' skin')}</div>
    <h3 class="skn">${esc(sk[1])}</h3>
    <div class="seg sktype" id="skt2" role="radiogroup" aria-label="What to skin">${Object.entries(STYPE).map(([k, [n, s]]) => `<button type="button" role="radio" aria-checked="${k === t}" class="${k === t ? 'on' : ''}" data-t="${k}"><b>${n.replace(' skin', '')}</b><small>${s}</small></button>`).join('')}</div>
    ${t === 'lap' ? `<p class="small">Full vinyl skin for the lid, matte laminate, bubble-free, cut to your laptop's exact size.</p>
      ${lap ? `<div class="sklap"><span class="lbl">Your laptop</span><b>${esc(lap.n)}</b><a href="/design/?skin=${encodeURIComponent(id)}#pick">Change</a></div>` : `<div class="sklap"><span class="lbl">Your laptop</span><b>Not chosen yet</b><span>The price depends on your laptop's size.</span></div>`}`
      : `<p class="small">${t === 'kb' ? 'Covers the keyboard area and palm rest, cut around the keys and the trackpad. Tell us your laptop model at checkout (in the location box) or on WhatsApp.' : 'A skin for the trackpad (the mouse pad on your laptop), cut to its exact size. Tell us your laptop model at checkout or on WhatsApp.'}</p>`}
    ${t === 'lap' && !lap ? `<a class="btn y" href="/design/?skin=${encodeURIComponent(id)}">Choose my laptop</a><p class="small" style="text-align:center">Pick your model once, then see it on your laptop with the exact price.</p>`
      : `<div class="sum1"><span>${esc(STYPE[t][0])}${t === 'lap' ? ' · ' + esc(lap.scr) + '″' : ''}</span><b>${CUR}${price()}</b></div>
    <button class="btn y" type="button" id="skbuy">Buy now · ${CUR}${price()}</button>
    <div class="two"><button class="btn o" type="button" id="skadd">Add to cart</button><a class="btn o" href="/design/?skin=${encodeURIComponent(id)}" id="sktry">Design on my laptop</a></div>`}`;
    $('#skx').onclick = () => box.hidden = true;
    if (t !== 'lap') skinMock(id, t, 600).then(u => { const m = $('#skmk'); if (m && u) m.src = u; });
    $('#skt2').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { t = b.dataset.t; buzz(); draw(); } };
    if ($('#skadd')) $('#skadd').onclick = () => { const k = key(); setPack(k, (packs[k] || 0) + 1); buzz(); box.hidden = true; toast(`${sk[1]} ${STYPE[t][0].toLowerCase()} added`); };
    if ($('#skbuy')) $('#skbuy').onclick = () => { box.hidden = true; buyNow(key()); };
    };
  draw(); box.hidden = false; openSheetA11y(box);
}

// ---------- decals ----------
// one panel per sheet, kept between redraws so picking an option never replays the slide-in
function sheetIn(box, label) { let i = box.firstElementChild; if (!i || !i.classList.contains('in')) { box.innerHTML = '<div class="in" role="dialog" aria-modal="true"></div>'; i = box.firstElementChild; } i.setAttribute('aria-label', label); return i; }
function decalsGrid() {
  return `<p class="sub" style="margin:2px 0 12px">Cut-out shapes with no background that play with your laptop: around the trackpad, peeking over an edge, or hugging the logo. Tap one to see it on a real laptop. ${CUR}${XP.decal} each, black or white.</p>
    <div class="cats skins">${DECALS.map((d, i) => `<a class="catc" href="#decal-${d[0]}" data-dec="${d[0]}"><div class="table sk" style="aspect-ratio:3/2;background:#ececee"><img class="dci" style="${d[2] === 'peek' ? 'object-position:center bottom' : ''}" src="decals/${d[0]}-r.${IX}" alt="${esc(d[1])}, Laptop Art on a real laptop" loading="lazy" decoding="async" style="width:100%;height:100%;object-fit:cover"><span class="newb">New</span>${heart('dc:' + d[0], d[1])}</div>
      <div class="cmeta"><span class="no">${String(i + 1).padStart(2, '0')}</span><b>${esc(d[1])}</b><span>${DKIND[d[2]]} · ${CUR}${XP.decal}</span></div></a>`).join('')}</div>`;
}
function decalSheet(id) {
  const d = DEC[id]; if (!d) return; let col = store.get('sl-dcol', 'b'), view = 'r';
  let box = $('#dcs'); if (!box) { box = document.createElement('div'); box.id = 'dcs'; box.className = 'sheet'; document.body.appendChild(box); box.addEventListener('click', e => { if (e.target === box) box.hidden = true; }); }
  const key = () => `dc~${id}${col === 'w' ? '~w' : ''}`;
  const draw = () => { sheetIn(box, `${d[1]}, Laptop Art`).innerHTML = `<div class="grab"></div><h3>Laptop Art <button type="button" class="chip" id="dcx">Close</button></h3>
    <div class="seg dcv" id="dcv" role="tablist" aria-label="Pictures"><button type="button" role="tab" aria-selected="${view === 'r'}" class="${view === 'r' ? 'on' : ''}" data-v="r">Real photo</button><button type="button" role="tab" aria-selected="${view === 'p'}" class="${view === 'p' ? 'on' : ''}" data-v="p">In ${col === 'w' ? 'white' : 'black'}, clean</button></div>
    <div class="skview"><img class="skimg" src="decals/${id}-${view === 'r' ? 'r' : col === 'w' ? 'pw' : 'p'}.${IX}" alt="${esc(d[1])} ${view === 'r' ? 'on a real laptop' : `in ${col === 'w' ? 'white' : 'black'} on a ${col === 'w' ? 'dark' : 'silver'} laptop`}" style="${view === 'r' ? 'object-fit:contain;background:#111' : ''}">${heart('dc:' + id, d[1])}</div>
    <p class="small" style="margin:-4px 0 8px;opacity:.75">${view === 'r' ? 'This is how it looks on a laptop. You get the shape only, cut from vinyl.' : 'Your colour on a plain laptop, so you can see the exact shape.'}</p>
    <h3 class="skn">${esc(d[1])}</h3><p class="small">${DKIND[d[2]]}. One colour, no background: only the shape sticks to your laptop.${d[2] === 'lid' ? ' Made for laptops with a logo in the middle of the lid (like a MacBook).' : ''}</p>
    <div class="seg sktype" id="dcc" role="radiogroup" aria-label="Colour"><button type="button" role="radio" aria-checked="${col === 'b'}" class="${col === 'b' ? 'on' : ''}" data-c="b"><b>Black</b><small>for silver & light laptops</small></button><button type="button" role="radio" aria-checked="${col === 'w'}" class="${col === 'w' ? 'on' : ''}" data-c="w"><b>White</b><small>for dark laptops</small></button></div>
    <div class="sum1"><span>Laptop Art · ${col === 'w' ? 'white' : 'black'}</span><b>${CUR}${XP.decal}</b></div>
    <button class="btn y" type="button" id="dcbuy">Buy now · ${CUR}${XP.decal}</button><button class="btn o" type="button" id="dcadd">Add to cart</button>`;
    $('#dcx').onclick = () => { box.hidden = true; if (location.hash.startsWith('#decal-')) history.replaceState(null, '', location.pathname); };
    $('#dcv').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { view = b.dataset.v; buzz(); draw(); } };
    $('#dcc').onclick = e => { const b = e.target.closest('[data-c]'); if (b) { col = b.dataset.c; view = 'p'; store.set('sl-dcol', col); buzz(); draw(); } };
    $('#dcadd').onclick = () => { const k = key(); setPack(k, (packs[k] || 0) + 1); buzz(); box.hidden = true; toast(`${d[1]} added`); };
    $('#dcbuy').onclick = () => { box.hidden = true; buyNow(key()); }; };
  draw(); box.hidden = false; openSheetA11y(box);
}

// ---------- recommendations: same category, then real best sellers (never fake) ----------
function related(p, n = 6) { const same = (CAT[p.cat] || { packs: [] }).packs.filter(id => id !== p.id && PK[id]);
  const pop = POPL.filter(id => id !== p.id && !same.includes(id) && PK[id] && (PK[id].cat === p.cat || true));
  return [...same, ...pop].slice(0, n).map(id => itemOf(id)).filter(Boolean); }
function alsoLike(title, list) { return list.length ? `<section class="also"><div class="dh"><span class="lbl">${esc(title)}</span><span class="lbl">swipe →</span></div><div class="dl">${list.map(it => `<a class="dc" href="${it.href}"><span class="di" style="--tb:${it.bg || '#151517'}"><img src="${it.img}" alt="${esc(it.name)}" loading="lazy" decoding="async"></span><b>${esc(it.name)}</b><small>${it.from ? 'from ' : ''}${CUR}${it.price}</small></a>`).join('')}</div></section>` : ''; }

// ---------- help centre + support tickets ----------
const HELP = [
  ['Ordering', [['How do I order?', 'Tap Buy now on any pack or skin (or add a few things to your cart), pick your free sticker, add your name, WhatsApp number and location, and pay on Moolre. You come straight back to your order page.'],
    ['Can I pick single stickers?', `Yes. Open any pack, tap the stickers you like (${CUR}${PRICE} each) and check out. We lay them out on one Skin Lab sheet for you.`],
    ['Can I design my own laptop?', 'Yes. In Design, pick your laptop model, then place skins and stickers on the lid, keyboard area and bottom at real size. Add it to the cart when you like it.']]],
  ['Payments', [['How do I pay?', 'Online with Moolre: Mobile Money (MTN, Telecel, AT). Your payment is checked with Moolre before anything is printed.'],
    ['I paid but the page says not paid', 'MoMo can take a minute. Open your order page and tap Check again: it never charges you twice. Still stuck? Report a problem below with your order number.'],
    ['Is delivery included?', 'No. You pay for the products online. Delivery or pickup is agreed with you on WhatsApp, and any delivery cost is told to you before we send.']]],
  ['Sizes & products', [['How big are the stickers?', 'Singles are about 5.5 cm. On sheets they are 2.5 to 7.5 cm. A5 is a small sheet, A4 a big sheet, A3 a pick & mix of about 84, and XL is one 18 cm centrepiece for your lid.'],
    ['Which skin size do I need?', `Small fits up to 13.3″, Medium 14–15.6″, Large 16–17.3″. Custom (${CUR}${SKINP.C.price}) is a full wrap or your own picture.`]]],
  ['Laptop Art', [['What is Laptop Art?', `Cut-out shapes with no background (${CUR}${XP.decal}), in black or white. They play with your laptop: around the trackpad, peeking over an edge, or hugging the logo on the lid. Tap any one to see it on a real laptop first.`]]],
  ['Free sticker', [['How does the free sticker work?', 'Every order gets one free sticker. Pick it at checkout. It is never charged and you can change it until you pay.']]],
  ['Delivery & tracking', [['How do I track my order?', 'Your order page shows every step with the time: payment confirmed, artwork, printing, quality check, ready, out for delivery, delivered. Find it under Your orders on the shop, or type the order number below.'],
    ['Where do you deliver?', 'We are in Accra and arrange delivery or pickup with you on WhatsApp, including to university campuses.']]],
  ['Problems', [['Something is wrong with my order', 'Use the form below or Report a problem on your order page. You get a reference number and we reply on WhatsApp. Replacements and refunds are sorted with you case by case.'],
    ['How do I apply or remove stickers?', 'See the care guide: clean the spot, peel from a corner, smooth it down and press firmly.']]]];
function vHelp(orderRef) {
  app.innerHTML = `<section class="sec" style="padding-top:14px"><div class="crumb"><a href="#">Shop</a> / <span>Help</span></div>
    <div class="sech"><div><h2>Help <em>centre</em></h2><p class="sub">Answers first. A real person on WhatsApp if you need one.</p></div></div>
    <form class="track" id="trk"><label for="trk-i" class="lbl">Track an order</label><div class="tr2"><input id="trk-i" placeholder="e.g. SL-ABC12" autocapitalize="characters" value="${esc(orderRef || '')}"><button class="btn y" type="submit">Track</button></div></form>
    <form class="cq" id="cq"><h3>Custom size? Get a price</h3><p class="small">A big lid sticker, a sheet of your own designs, a skin for an odd laptop. Type the size and we'll tell you roughly what it costs.</p>
      <div class="cq-g"><div class="fld"><label for="cq-k">What</label><select id="cq-k"><option value="sticker">Stickers (print &amp; cut)</option><option value="skin">Skin</option><option value="decal">Laptop Art (cut-out)</option></select></div>
        <div class="fld"><label for="cq-w">Width (cm)</label><input id="cq-w" type="number" inputmode="decimal" min="1" max="300" placeholder="e.g. 30"></div><div class="fld"><label for="cq-h">Height (cm)</label><input id="cq-h" type="number" inputmode="decimal" min="1" max="300" placeholder="e.g. 20"></div>
        <div class="fld"><label for="cq-q">How many</label><input id="cq-q" type="number" inputmode="numeric" min="1" max="500" value="1"></div></div>
      <div id="cq-r" class="cq-r" role="status" aria-live="polite"></div></form>
    <div class="faq">${HELP.map(([t, qs]) => `<h3 class="lbl" style="margin:18px 0 6px">${esc(t)}</h3>${qs.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}`).join('')}
      <p style="margin-top:10px"><a class="lnk" href="/care/">Care guide: applying and removing stickers →</a></p></div>
    <form class="tk" id="tk" novalidate><h3>Report a problem or ask us</h3><p class="small">We reply on WhatsApp. You get a reference straight away.</p>
      <div class="fld"><label for="tk-t">What is it about?</label><select id="tk-t"><option value="order">An order</option><option value="payment">A payment</option><option value="delivery">Delivery</option><option value="damaged">Damaged or wrong item</option><option value="design">Design or custom order</option><option value="other">Something else</option></select></div>
      <div class="fld"><label for="tk-o">Order number (if you have one)</label><input id="tk-o" placeholder="SL-ABC12" value="${esc(orderRef || '')}" autocapitalize="characters"></div>
      <div class="fld" id="tkf-name"><label for="tk-n">Name</label><input id="tk-n" autocomplete="name" value="${esc(who.name || '')}" aria-describedby="tke-name"><small class="fe" id="tke-name"></small></div>
      <div class="fld" id="tkf-phone"><label for="tk-p">WhatsApp number</label><input id="tk-p" type="tel" inputmode="tel" autocomplete="tel" value="${esc(who.phone || '')}" aria-describedby="tke-phone"><small class="fe" id="tke-phone"></small></div>
      <div class="fld" id="tkf-msg"><label for="tk-m">Tell us what happened</label><textarea id="tk-m" maxlength="1500" aria-describedby="tke-msg"></textarea><small class="fe" id="tke-msg"></small></div>
      <button class="btn y" type="submit" id="tk-go">Send</button><div id="tk-ok" role="status"></div>
      <a class="btn wa" href="https://wa.me/${WA}?text=${encodeURIComponent(orderRef ? `Hello Skin Lab, I need help with order ${orderRef}.` : 'Hello Skin Lab, I need help.')}" target="_blank" rel="noopener"><svg class="wa-i"><use href="#wa"/></svg>Chat on WhatsApp instead</a></form></section>${footer}`;
  { let t; const go = async () => { const w = +$('#cq-w').value, h = +$('#cq-h').value, q = +$('#cq-q').value || 1, k = $('#cq-k').value, r = $('#cq-r'); if (!(w > 0 && h > 0)) { r.innerHTML = ''; return; }
      try { const j = await (await fetch(`/api/public/?a=quote&w=${w}&h=${h}&q=${q}&kind=${k}`)).json(); if (!j.price) throw 0;
        const what = `${q > 1 ? q + ' × ' : ''}${k === 'skin' ? 'skin' : k === 'decal' ? 'Laptop Art cut-out' : 'sticker print'} ${j.w} × ${j.h} cm`;
        r.innerHTML = `<div><span class="lbl">About</span><b>${CUR}${j.price}</b><small>${esc(what)} · final price confirmed on WhatsApp</small></div><a class="btn y" target="_blank" rel="noopener" href="https://wa.me/${WA}?text=${encodeURIComponent(`Hello Skin Lab, I'd like a custom ${what} (about ${CUR}${j.price}).`)}">Order this on WhatsApp</a>`;
      } catch (e) { r.innerHTML = '<small>Could not get a price right now. Ask us on WhatsApp.</small>'; } };
    ['#cq-w', '#cq-h', '#cq-q', '#cq-k'].forEach(x => $(x).addEventListener('input', () => { clearTimeout(t); t = setTimeout(go, 350); })); $('#cq').onsubmit = e => { e.preventDefault(); go(); }; }
  $('#trk').onsubmit = e => { e.preventDefault(); const v = $('#trk-i').value.trim().toUpperCase().replace(/\s/g, ''); if (/^SL-[2-9A-Z]{5}$/.test(v)) location.href = `/o/${v}/`; else toast('Order numbers look like SL-ABC12'); };
  $('#tk').onsubmit = async e => { e.preventDefault(); const err = (f, m) => { $('#tkf-' + f).classList.toggle('err', !!m); $('#tke-' + f).textContent = m || ''; };
    const name = $('#tk-n').value.trim(), phone = $('#tk-p').value.trim(), msg = $('#tk-m').value.trim(); err('name'); err('phone'); err('msg');
    if (name.length < 2) return err('name', 'Add your name'), $('#tk-n').focus(); if (!phoneOk(phone)) return err('phone', 'Use a WhatsApp number like 024 123 4567'), $('#tk-p').focus(); if (msg.length < 5) return err('msg', 'Tell us a little more'), $('#tk-m').focus();
    const b = $('#tk-go'); b.disabled = true; b.textContent = 'Sending…';
    try { const r = await fetch('/api/public/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ a: 'support', topic: $('#tk-t').value, order: $('#tk-o').value.trim(), name, phone, msg }) }), j = await r.json();
      if (!r.ok) { if (j.field) err(j.field, j.error); throw new Error(j.error); }
      $('#tk').innerHTML = `<div class="okd"><span class="okc">✓</span><span class="lbl">Reference ${esc(j.id)}</span><h3>We have your message.</h3><p>We'll reply on WhatsApp at <b>${esc(phone)}</b>. Keep your reference: <b>${esc(j.id)}</b>.</p><a class="btn o" href="#">Back to the shop</a></div>`; }
    catch (x) { b.disabled = false; b.textContent = 'Send'; toast(x.message || 'No connection, try again'); } };
}

// ---------- accessibility for sheets: Escape closes, focus goes in and comes back ----------
let lastFocus = null;
function openSheetA11y(box) { lastFocus = document.activeElement; setTimeout(() => { const f = box.querySelector('button, [href], input, select, textarea'); if (f) f.focus({ preventScroll: true }); }, 40); }
document.addEventListener('keydown', e => {
  const open = [...document.querySelectorAll('.sheet:not([hidden]), .lb:not([hidden])')].pop(); if (!open) return;
  if (e.key === 'Escape') { open.hidden = true; if (lastFocus && lastFocus.focus) lastFocus.focus(); return; }
  if (e.key === 'Tab') { const f = [...open.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select, textarea')].filter(x => x.offsetParent !== null); if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } }
});
new MutationObserver(ms => ms.forEach(m => { if (m.attributeName === 'hidden' && m.target.classList.contains('sheet') && !m.target.hidden) openSheetA11y(m.target); }))
  .observe(document.body, { subtree: true, attributes: true, attributeFilter: ['hidden'] });

// ---------- router ----------
function navOn(r) { if (!r && /^\/shop(\/|$)/.test(location.pathname)) r = 'search'; const k = !r ? 'home' : r === 'inspo' || r === 'mine' ? 'inspo' : r === 'contact' || r === 'help' || r.startsWith('help-') ? 'contact' : r === 'account' || r === 'saved' || r.startsWith('saved=') ? '' : r === 'stickers' || r.startsWith('stickers=') ? 'pick' : 'shop';
  ['home', 'shop', 'pick', 'inspo', 'contact'].forEach(x => { const e = $('#nv-' + x); if (e) { e.classList.toggle('on', x === k); e.toggleAttribute('aria-current', x === k); } }); }
let cartAt = 0;   // a late re-render (live stickers loading) must not close a cart that was just opened
function finishRoute(r) { try { const onShop = /^\/shop(\/|$)/.test(location.pathname); document.body.classList.toggle('wa-fab', !r && (location.pathname === '/' || onShop)); } catch (e) {} scrollTo(0, 0); ['home', 'design', 'shop', 'inspo', 'pick'].forEach(k => { const a = $('#t-' + k); if (a) a.classList.toggle('on', k === 'home'); const b = $('#nv-' + k); if (b) b.classList.toggle('on', k === 'home'); }); try { updBar(); } catch (e) {} try { savedBadge(); } catch (e) {} document.documentElement.classList.remove('nh'); try { navOn(route()); } catch (e) {} }
function render() {
  if(glassCleanup){glassCleanup();glassCleanup=null;}
  if(heroStickerCleanup){heroStickerCleanup();heroStickerCleanup=null;}
  if(homeSkinWheelCleanup){homeSkinWheelCleanup();homeSkinWheelCleanup=null;}
  const r = route();
  if (!r && Date.now() - cartAt < 15000 && !$('#cart').hidden) { vHome(); $('#cart').hidden = false; updBar(); return; }
  closeSheets();
  if (r === 'design' || r === 'studio' || r === 'design-pick') { location.replace('/design/'); return; }
  if (r === 'explore' || r === 'contact') { vHome(); finishRoute(''); setTimeout(() => { const t = $(r === 'explore' ? '#explore' : 'footer'); if (t) t.scrollIntoView(); }, 40); return; }
  if (r === 'account') { vAccount(); return finishRoute(r); }
  if (r === 'stickers' || r.startsWith('stickers=')) { vStickers(r.startsWith('stickers=') ? decodeURIComponent(r.slice(9)) : ''); return finishRoute(r); }
  if (r === 'search' || r.startsWith('search=')) { vSearch(r.startsWith('search=') ? r.slice(7) : ''); return finishRoute(r); }
  if (r === 'saved' || r.startsWith('saved=')) { vSaved(r.startsWith('saved=') ? r.slice(6) : ''); return finishRoute(r); }
  if (r === 'help' || r.startsWith('help-')) { vHelp(r.startsWith('help-') ? r.slice(5) : ''); return finishRoute(r); }
  if (r.startsWith('decal-') && DEC[r.slice(6)]) { store.set('sl-home', 'dc'); vHome(); finishRoute(''); setTimeout(() => decalSheet(r.slice(6)), 30); return; }
  if (r.startsWith('skin-') && SKIN[r.slice(5)]) { vHome(); finishRoute(''); setTimeout(() => skinSheet(r.slice(5)), 30); return; }
  const onShop = /^\/shop(\/|$)/.test(location.pathname);
  const onTst = /^\/testimony(\/|$)/.test(location.pathname);
  if (onTst) { vTestimony(); return finishRoute(''); }
  if (r === 'cart') { history.replaceState(null, '', location.pathname); cartAt = Date.now(); onShop ? vSearch() : vHome(); setTimeout(openCart, 50); } else if (r === 'inspo') vInspo(); else if (r === 'mine') vMine(); else if (r === 'categories') vCats(); else if (r.startsWith('order-')) vOrder(r); else if (r.startsWith('v-')) vView(r.slice(2)); else if (r.startsWith('o-')) vSealed(r.slice(2).split('.')[0]); else if (r.startsWith('unlock-')) vUnlock(r.slice(7)); else if (r === 'unlocked') vUnlock(store.get('sl-owner', '')); else if (CAT[r]) vCat(CAT[r]); else if (PK[r]) vPack(PK[r]); else if (onShop) vSearch(); else vHome();
  scrollTo(0, 0);
  const onShop2 = /^\/shop(\/|$)/.test(location.pathname);
  const tab = onShop2 ? 'shop' : r === 'stickers' ? 'pick' : r.startsWith('design') || r === 'studio' ? 'design' : 'home'; document.body.classList.toggle('is-design', tab === 'design' && r !== 'design-pick' && !!G.lap);
  ['home', 'design', 'shop', 'pick'].forEach(k => { const t = $('#t-' + k); if (t) t.classList.toggle('on', tab === k); const nv = $('#nv-' + k); if (nv) nv.classList.toggle('on', tab === k); });
  updBar(); savedBadge(); document.documentElement.classList.remove('nh'); navOn(r);
}
// skins the owner adds in the admin (/api/skins): they join the shop, the studio, the cart and the feed like the built-in ones
function addAdminSkins(j) { let n = 0; const prettyT = t => String(t).replace(/[-_]/g,' ').replace(/\b\w/g,function(c){return c.toUpperCase();});
  const reg = x => { const low = (Array.isArray(x.tags) && x.tags.length ? x.tags : (x.tag ? [x.tag] : [])).map(t => String(t).toLowerCase()); low.forEach(k => { if (!SKCATN[k]) SKCATN[k] = (j && j.tags && j.tags[k]) || prettyT(k); }); return low.length ? low : ['art']; };
  for (const x of [...((j && j.skins) || [])].reverse()) { if (!/^sk-[a-z0-9-]+$/.test(x.id)) continue; const low = reg(x);
    if (SKIN[x.id]) { SKTAG[x.id] = low[0]; SKTAGX[x.id] = low; continue; }
    const e = [x.id, String(x.name || 'New skin').slice(0, 40), 'photo']; if (x.url || x.image) e[5] = x.url || x.image || ''; SKINS.unshift(e); SKIN[x.id] = e; SKTAG[x.id] = low[0]; SKTAGX[x.id] = low; NEWSKIN.add(x.id); n++; } return n; }
try { addAdminSkins(JSON.parse(localStorage.getItem('sl-skins') || 'null')); } catch (e) {}
fetch('/api/skins/').then(r => r.ok ? r.json() : null).then(j => { if (!j) return; try { localStorage.setItem('sl-skins', JSON.stringify(j)); } catch (e) {}
  if (addAdminSkins(j) && !document.querySelector('.sheet:not([hidden])')) { const y = scrollY; render(); scrollTo(0, y); } }).catch(() => {});
addEventListener('hashchange', render);
fetch('/free/free.json').then(r => r.ok ? r.json() : null).then(f => { if (!f) return; try { localStorage.setItem('sl-free-cat', JSON.stringify(f)); } catch (e) {} if (!FREE.length) { addFree(f); const y = scrollY; render(); scrollTo(0, y); } }).catch(() => {});
fetch('/api/catalog/').then(r => r.ok ? r.json() : null).then(c => { if (!c) return; try { localStorage.setItem('sl-drops', JSON.stringify(c)); } catch (e) {}
  if (addDrops(c) && !document.querySelector('.sheet:not([hidden])')) { const y = scrollY; render(); scrollTo(0, y); } }).catch(() => {});
let rt, lw = innerWidth;
addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (innerWidth !== lw) { lw = innerWidth; const y = scrollY; render(); scrollTo(0, y); } }, 200); });
// AVIF when the browser decodes it (almost all now), WebP otherwise. Decided before the first paint.
let IX = 'webp';
// avif -> webp fallback: new skins are stored webp-only (the admin browser encodes them), so an
// avif request for those 404s. One delegated listener swaps every failed avif image to webp.
document.addEventListener('error', e => { const im = e.target; if (im && im.tagName === 'IMG' && /\.avif(\?|$)/.test(im.src) && !im.dataset.avifFall) { im.dataset.avifFall = '1'; im.src = im.src.replace(/\.avif(\?|$)/, '.webp$1'); } }, true);
function preloadTop() { const urls = []; try { shopList('all').slice(0, 4).forEach(x => urls.push(x.img)); } catch (e) {} try { WHEEL.forEach(w => urls.push('skins/' + w[0] + '-s.' + IX)); } catch (e) {} urls.filter(Boolean).forEach(href => { try { const l = document.createElement('link'); l.rel = 'preload'; l.as = 'image'; l.href = href; document.head.appendChild(l); } catch (e) {} }); }
(() => { let done = 0; const go = () => { if (!done++) { try { preloadTop(); } catch (e) {} render(); } };
  try { if (localStorage.getItem('sl-ix') === 'avif') { IX = 'avif'; return go(); } } catch (e) {}
  const t = new Image(); t.onload = () => { if (t.width === 2) { IX = 'avif'; try { localStorage.setItem('sl-ix', 'avif'); } catch (e) {} } go(); };
  t.onerror = go; setTimeout(go, 250); t.src = 'data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADrbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAAAAAAAOcGl0bQAAAAAAAQAAAB5pbG9jAAAAAEQAAAEAAQAAAAEAAAETAAAAKAAAAChpaW5mAAAAAAABAAAAGmluZmUCAAAAAAEAAGF2MDFDb2xvcgAAAABqaXBycAAAAEtpcGNvAAAAFGlzcGUAAAAAAAAAAgAAAAIAAAAQcGl4aQAAAAADCAgIAAAADGF2MUOBAAwAAAAAE2NvbHJuY2x4AAEADQAGgAAAABdpcG1hAAAAAAAAAAEAAQQBAoMEAAAAMG1kYXQSAAoIGAA2iAhoNCAyGhlHh4Yhh5555oAAAJBAyRxhSytNj1FFTqSg'; })();
})();
