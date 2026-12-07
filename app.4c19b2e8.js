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
// online payment (Paystack): on once the shop adds its key; asked once per visit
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
const count = () => nSingles() + nPacks() + cleanDesigns().reduce((n,x)=>n+Math.max(1,+x.q||1),0);
const money = () => nSingles() * PRICE + Object.entries(packs).reduce((a, [k, q]) => a + q * pkOf(k).price, 0) + cleanDesigns().reduce((sum,x) => sum + dsgPrice(x.d) * Math.max(1,+x.q||1), 0);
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
  const sk = Object.entries(packs).reduce((t, [k, q]) => t + (String(k).startsWith('skin~') ? q : 0), 0), nk = ds.reduce((t,d) => t + dsgSkins(d),0) + sk, dn=cleanDesigns().reduce((n,x)=>n+Math.max(1,+x.q||1),0); $('#bar-t').textContent = [np - sk ? `${np - sk} pack${np - sk > 1 ? 's' : ''}` : '', ns ? `${ns} sticker${ns > 1 ? 's' : ''}` : '', dn ? `${dn} laptop design${dn > 1 ? 's' : ''}` : '', freeCode() && count() ? '1 free' : '', nk ? `${nk} skin${nk > 1 ? 's' : ''}` : ''].filter(Boolean).join(' + ') + ' in your cart';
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
const dsgPrice = d => d ? Object.values(d.items || {}).flat().filter(o => !isFree(o.c)).length * PRICE + (['lid', 'kb', 'bot'].some(k => (d.skin || {})[k]) ? SKINP[d.skinSize || 'M'].price : 0) + (dsgPad(d) ? XP.tp : 0) : 0;
// ---------- singles sheet: the single stickers a customer picks, laid out on the Skin Lab template ----------
const PICK_CM = 5.5;
const dsgFree = () => { return allDesigns().some(d => Object.values(d.items || {}).flat().some(o => isFree(o.c))) ? 'on-design' : ''; };
const freeCode = () => dsgFree() ? '' : (freePick && CODE[freePick] ? freePick : '');   // long side of each single sticker on the sheet
const stickerSrc = c => (CODE[c] && CODE[c].it[6]) || `hd/${c}.avif`;
const pickImg = c => new Promise(ok => { const i = new Image(); if (/^https?:/.test(stickerSrc(c))) i.crossOrigin = 'anonymous'; i.onload = () => ok({ im: i, sx: 0, sy: 0, sw: i.width, sh: i.height });
  i.onerror = () => { const { p, it } = CODE[c], a = new Image(); a.onload = () => ok({ im: a, sx: it[1], sy: it[2], sw: it[3], sh: it[4] }); a.onerror = () => ok(null); a.src = `atlas/${p.id}.${IX}`; }; i.src = stickerSrc(c); });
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
  const fc = freeCode(), entries = [...Object.entries(cart).filter(([c]) => CODE[c]), ...(fc ? [[fc, 1]] : [])], key = JSON.stringify(entries) + '|' + name + '|' + IX; if (!entries.length) return null;
  if (picksCache.key === key) return picksCache.res;
  const codes = entries.flatMap(([c, q]) => Array(Math.min(q, 30)).fill(c)), ims = {};
  await Promise.all([...new Set(codes)].map(c => pickImg(c).then(r => ims[c] = r)));
  const list = codes.map(c => { const r = ims[c], a = r ? r.sw / r.sh : CODE[c].it[3] / CODE[c].it[4], L = PICK_CM * 10; return { c, w: a >= 1 ? L : L * a, h: a >= 1 ? L / a : L }; });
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
  const ids = Object.keys(packs).map(k => pkOf(k)).filter(o => o && o.p && o.p.cat && PK[o.id]).map(o => o.id); if (!ids.length) return '';
  const list = related(PK[ids[0]], 8).filter(it => !ids.includes(it.k)).slice(0, 4); if (!list.length) return '';
  return `<div class="grp">You might also like</div><div class="dl cmini">${list.map(it => `<a class="dc" href="${it.href}" onclick="document.getElementById('cart').hidden=true"><span class="di" style="--tb:${it.bg || '#151517'}"><img src="${it.img}" alt="" loading="lazy"></span><b>${esc(it.name)}</b><small>${it.from ? 'from ' : ''}${CUR}${it.price}</small></a>`).join('')}</div>`; }
function localArtThumb(id){return new Promise(resolve=>{try{const req=indexedDB.open('sl-art',1);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('art'))req.result.createObjectStore('art',{keyPath:'id'});};req.onsuccess=()=>{const db=req.result;try{const t=db.transaction('art','readonly'),r=t.objectStore('art').get(id);r.onsuccess=()=>resolve(r.result&&r.result.thumb||'');r.onerror=()=>resolve('');}catch(e){resolve('');}};req.onerror=()=>resolve('');}catch(e){resolve('');}});}
function openCart(focus) {
  const items = Object.entries(cart), pk = Object.entries(packs), b = $('#c-body'), designs = cleanDesigns();
  if (!items.length && !pk.length && !designs.length) {
    b.innerHTML = `<div class="empty-c"><b>Your cart is empty</b>Pick a pack, or design your laptop.</div><a class="btn y" href="#" id="c-go">Choose a category</a>`;
    $('#c-go').onclick = () => $('#cart').hidden = true; $('#cart').hidden = false; return;
  }
  const designSkinCount = designs.reduce((n,x) => n + dsgSkins(x.d) + (dsgPad(x.d)?1:0),0);
  b.innerHTML = `${designs.length ? `<div class="grp">Your laptop designs</div><p class="cart-save-note">Saved on this device. It becomes a Skin Lab order when you complete checkout and payment.</p><div class="dsg-cart">${designs.map(({id,d,q=1},i) => { const dn=Object.values(d.items||{}).flat().length, price=dsgPrice(d), editData={li:d.li,col:d.col,name:d.name||d.laptop,packName:d.packName,scr:d.scr,skin:d.skin||{},skinSize:d.skinSize,artT:d.artT||{},items:d.items||{}},surfaces=[['lid','Laptop lid'],['kb','Keyboard'],['pad','Trackpad'],['bot','Laptop bottom']].filter(([key])=>d.skin&&d.skin[key]).map(([key,label])=>{const sid=d.skin[key],raw=String(sid),uploaded=raw.startsWith('up:'),artId=uploaded?raw.slice(3):'',src=uploaded?'':`/skins/${encodeURIComponent(raw)}-s.${IX}`,alt=uploaded?'Your uploaded artwork':skinName(sid);return `<div class="dsg-surface"><span class="dsg-surface-img" ${uploaded?`data-art-thumb="${esc(artId)}"`:''}>${src?`<img src="${src}" alt="">`:uploaded?'✦':'✦'}</span><span><b>${label}</b><small>${esc(alt)}</small></span></div>`;}).join(''); return `<div class="mypk" data-design="${esc(id)}">${(d.sheets&&d.sheets.length?d.sheets:[d.sheet]).filter(Boolean).map((src,page)=>`<button type="button" class="mys" data-sheet="${esc(id)}" data-page="${page}" aria-label="See ${esc(d.sheetSizes?.[page]||d.sheetSize||'sheet')} sheet ${page+1} bigger"><img src="${esc(src)}" alt="${esc(d.sheetSizes?.[page]||'')} sticker sheet ${page+1}"><small>${esc(d.sheetSizes?.[page]||d.sheetSize||'')} · sheet ${page+1}</small></button>`).join('')}<div class="myt">${d.thumb ? `<img src="${esc(d.thumb)}" alt="Your laptop design">` : ''}<span class="lbl">Design ${i+1}</span><b>${esc(d.packName || d.laptop || 'Laptop design')}</b><span>${esc(d.laptop || d.name || '')} · ${dn} sticker${dn===1?'':'s'}${dsgSkins(d) ? ' · skin' : ''}${dsgPad(d) ? ' · trackpad skin' : ''}</span>${surfaces?`<div class="dsg-surfaces" aria-label="Selected skins by laptop surface">${surfaces}</div>`:''}<span class="pr">${CUR}${price*q}${q>1?` · ${q} copies`:''}</span><span class="dl"><a href="/design/?edit=${encodeURIComponent(id)}#d-${b64u.enc(new TextEncoder().encode(JSON.stringify(editData)))}" data-edit="${esc(id)}">Edit</a><button type="button" class="lnk" data-remove-design="${esc(id)}">Remove</button><span class="dqty"><button type="button" data-dq="${esc(id)}" data-d="-1" aria-label="Remove one copy">−</button><b>${q}</b><button type="button" data-dq="${esc(id)}" data-d="1" aria-label="Add one copy">+</button></span></span></div></div>`; }).join('')}</div>` : ''}
    ${pk.length ? `<div class="rows">${pk.map(([k, q]) => `<div class="row"><div class="th"><img src="${sh(pkOf(k).img, 'sheets-sm')}" alt="" loading="lazy" style="height:54px;width:auto;border-radius:3px"></div><div class="nm"><b style="font-family:var(--body)">${esc(pkOf(k).p.nice)}</b><span>${(pkOf(k).skin || pkOf(k).decal) ? `${SZ[pkOf(k).size]} · ${pkOf(k).fit}` : `${SZ[pkOf(k).size]} · ${pkOf(k).n} stickers`} · ${CUR}${pkOf(k).price}</span></div>
      <div class="qty"><button type="button" data-p="${k}" data-d="-1" aria-label="One less ${esc(pkOf(k).label)}">−</button><span>${q}</span><button type="button" data-p="${k}" data-d="1" aria-label="One more ${esc(pkOf(k).label)}">+</button></div></div>`).join('')}</div>` : ''}
    ${items.length || freeCode() ? `<div class="mypk" id="c-picks"><div class="pick-sheets" id="c-psheets"><span class="lbl">Laying out your sheets…</span></div>
      <div class="myt"><span class="lbl">Your singles sheet</span><b>${esc(who.name ? who.name.split(' ')[0] + "'s picks" : 'My picks')}</b><span id="c-pinfo">${nSingles()} sticker${nSingles() === 1 ? '' : 's'} · ${PICK_CM} cm each</span><span class="pr">${CUR}${nSingles() * PRICE}</span></div></div>
      <div class="grp">Single stickers · ${CUR}${PRICE} each</div><div class="rows">${items.map(([c, q]) => `<div class="row"><div class="th">${spr(CODE[c].p, CODE[c].it, 50)}</div><div class="nm"><b>${c}</b><span>${esc(CODE[c].p.nice)}</span></div>
      <div class="qty"><button type="button" data-q="${c}" data-d="-1" aria-label="One less ${c}">−</button><span>${q}</span><button type="button" data-q="${c}" data-d="1" aria-label="One more ${c}">+</button></div></div>`).join('')}</div>` : ''}
    ${FREE.length ? `<div class="grp">Optional · free sticker (skip if you don't want one)</div>${dsgFree() ? `<p class="small" style="margin:4px 0 10px">Your free sticker is already on your laptop design.</p>` : `<div class="fl fl2">${FREE.map(x => `<button type="button" class="fc ${x.code === freePick ? 'on' : ''}" data-free="${x.code}" aria-label="Choose ${esc(x.name)}, free"><img src="free/${x.code}-s.webp" alt="" loading="lazy"><i>FREE</i></button>`).join('')}<button type="button" class="fc ${freePick ? '' : 'on'}" data-free="skip" aria-label="Skip free sticker"><span aria-hidden="true" style="font-size:22px">×</span><i>SKIP</i></button></div>`}` : ''}
    ${singlesShort() ? `<div class="minbar" role="status"><b>Add ${CUR}${singlesShort()} more to check out</b><span>Single stickers start from ${CUR}${MIN_SINGLES} an order (that's ${Math.ceil(MIN_SINGLES / PRICE)} stickers), because your picks print on a sheet of their own. Add ${Math.ceil(singlesShort() / PRICE)} more sticker${Math.ceil(singlesShort() / PRICE) > 1 ? 's' : ''}, or a full pack.</span><i style="--p:${Math.round(singlesSub() / MIN_SINGLES * 100)}%"></i></div>` : ''}
    ${cartAlso()}<div class="sum" aria-label="Payment summary"><span class="lbl">Payment summary</span>
      <div class="sline"><span>Products</span><span>${CUR}${money()}</span></div>
      <div class="sline"><span>Optional free sticker</span><span>${(() => { const codes=allDesigns().flatMap(d=>Object.values(d.items||{}).flat().map(o=>o.c)),c=codes.find(isFree)||freeCode(),f=FREE.find(x=>x.code===c);return f?esc(f.name)+' · FREE':'skipped'; })()}</span></div>
      <div class="sline"><span>Delivery</span><span>to be confirmed on WhatsApp</span></div>
      <div class="big" style="border:0;padding:0;margin:6px 0 0"><span>${PAY ? 'Pay now' : 'Total'}</span><span>${priceTxt(money(), designSkinCount > 0)}</span></div><div class="small"><span>${PAY ? 'Secure payment with Mobile Money or card (Paystack). Delivery is not included and is agreed with you before we send.' : 'Pay with MoMo when we confirm · delivery agreed with you'}</span></div></div>
    <form class="ck" id="ck" novalidate>
      <div class="grp">Your details</div>
      <ol class="steps3" aria-label="Checkout steps"><li class="on">Review</li><li class="on">Your details</li><li>Pay on Paystack</li><li>Order confirmed</li></ol>
      <div class="fld" id="f-name"><label for="c-name">Name</label><input id="c-name" autocomplete="name" placeholder="e.g. Ama Mensah" value="${esc(who.name)}" required aria-describedby="e-name"><small class="fe" id="e-name"></small></div>
      <div class="fld" id="f-phone"><label for="c-phone">WhatsApp number</label><input id="c-phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="e.g. 024 123 4567" value="${esc(who.phone || '')}" required aria-describedby="e-phone"><small class="fe" id="e-phone"></small></div>
      ${PAY ? `<div class="fld"><label for="c-email">Email <span style="opacity:.6">(optional, for your receipt)</span></label><input id="c-email" type="email" inputmode="email" autocomplete="email" placeholder="e.g. ama@gmail.com" value="${esc(who.email || '')}"></div>` : ''}
      <div class="fld"><label for="c-loc">Location</label><input id="c-loc" autocomplete="address-level2" placeholder="e.g. East Legon" value="${esc(who.loc)}"></div>
      <button class="btn y" type="submit" id="c-send"${singlesShort() ? ' disabled aria-disabled="true"' : ''}>${singlesShort() ? `Add ${CUR}${singlesShort()} more to check out` : PAY && money() ? `Pay ${CUR}${money()} securely` : `Place order${money() ? ` · ${CUR}${money()}` : ''}`}</button>
      <p class="small ckn">${PAY ? 'Secure payment by Paystack (Mobile Money or card). Your order is placed the moment your payment is confirmed.' : 'Online payment is switched off right now. Chat with us on WhatsApp and we will help you order.'}</p>
    </form>
    <button class="btn o" type="button" id="c-clear">Empty cart</button>`;
  b.querySelectorAll('[data-art-thumb]').forEach(async box=>{const thumb=await localArtThumb(box.dataset.artThumb);if(thumb&&box.isConnected){box.textContent='';const im=document.createElement('img');im.src=thumb;im.alt='Your uploaded artwork';box.appendChild(im);}});
  const keep = () => { who = { ...who, name: $('#c-name').value.trim(), phone: $('#c-phone').value.trim(), loc: $('#c-loc').value.trim(), email: $('#c-email') ? $('#c-email').value.trim() : who.email || '' }; store.set('sl-who', who); };
  ['#c-name', '#c-phone', '#c-loc', '#c-email'].filter(s => $(s)).forEach(s => $(s).addEventListener('input', () => { keep(); $(s).closest('.fld').classList.remove('err'); }));
  b.onclick = e => { const fr = e.target.closest('[data-free]'); if (fr) { pickFree(fr.dataset.free, true); picksCache.key = ''; return openCart(); }
    const sh = e.target.closest('[data-sheet]'); if (sh) { const item=designs.find(x=>x.id===sh.dataset.sheet); if(item){const page=Math.max(0,+sh.dataset.page||0),src=(item.d.sheets||[])[page]||item.d.sheet;if(src){$('#lb-img').src=src;$('#lb').hidden=false;}} return; }
    const rm = e.target.closest('[data-remove-design]'); if (rm) { const next=designs.filter(x=>x.id!==rm.dataset.removeDesign); store.set('sl-designs',next); store.set('sl-dsg',next[0]?.d||null); updBar(); openCart(); return; }
    const dq=e.target.closest('[data-dq]');if(dq){const next=designs.map(x=>x.id===dq.dataset.dq?{...x,q:Math.max(1,Math.min(99,(+x.q||1)+(+dq.dataset.d)))}:x);store.set('sl-designs',next);store.set('sl-dsg',next[0]?.d||null);updBar();openCart();return;}
    const k = e.target.closest('[data-q],[data-p]'); if (!k) return;
    if (k.dataset.q) setQty(k.dataset.q, (cart[k.dataset.q] || 0) + +k.dataset.d); else setPack(k.dataset.p, (packs[k.dataset.p] || 0) + +k.dataset.d); openCart(); };
  $('#ck').onsubmit = e => { e.preventDefault(); keep(); placeOrder(); };
  $('#c-clear').onclick = () => { cart = {}; packs = {}; store.set('sl-designs', []); store.set('sl-dsg', null); saveCart(); updBar(); openCart(); };
  if (items.length || freeCode()) singlesSheet(who.name).then(r => { const box=$('#c-psheets');if(!box)return;if(!r){$('#c-picks').hidden=true;return;}box.innerHTML=(r.images||[r.img]).map((src,i)=>`<button type="button" class="mys" data-picks-page="${i}" aria-label="Preview ${r.sheetSizes?.[i]||r.size} singles sheet ${i+1}"><img src="${src}" alt="${r.sheetSizes?.[i]||r.size} singles sheet ${i+1}"><small>${r.sheetSizes?.[i]||r.size} · sheet ${i+1}</small></button>`).join('');$('#c-pinfo').textContent=`${r.size} · ${r.images?.length||1} sheet${(r.images?.length||1)===1?'':'s'} · ${r.n} stickers, real size`;box.onclick=e=>{const b=e.target.closest('[data-picks-page]');if(!b)return;$('#lb-img').src=(r.images||[r.img])[+b.dataset.picksPage];$('#lb').hidden=false;};});
  $('#cart').hidden = false;
  if (focus) setTimeout(() => { const f = !who.name ? '#c-name' : !who.phone ? '#c-phone' : null; if (f) $(f).focus(); else $('#ck').scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 250);
}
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
    designs: await Promise.all(prepared.map(async ({entry,art}) => { const dg=entry.d; return { cartId:entry.id,q:Math.max(1,+entry.q||1),line:dsgLine(dg),laptop:dg.laptop||dg.name,packName:dg.packName,li:dg.li,scr:dg.scr,col:dg.col,size:dg.sheetSize||'',n:Object.values(dg.items).flat().length,skins:Object.entries(dg.skin||{}).filter(([,v])=>v).map(([k,id])=>(k==='pad'?'Trackpad: ':'')+skinName(id)),skinSize:dsgSkins(dg)?(dg.skinSize||'M'):'',skinPrice:dsgSkins(dg)?SKINP[dg.skinSize||'M'].price:0,layout:(dg.layout||[]).map(l=>({...l,editorW:l.w,editorH:l.h})),sheetSizes:dg.sheetSizes||[],sheets:dg.sheets||[],scaled:false,sheet:dg.sheet||null,mock:dg.thumb||null,raw:dsgPack(dg),art}; })),
    design: null };
  try {
    const r = await fetch('/api/order/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }), j = await r.json().catch(() => ({}));
    if (!r.ok || !j.id) { if (j.field) ferr(j.field === 'phone' ? 'phone' : 'name', j.error); throw new Error(j.error || 'The order could not be sent'); }
    // nothing is ordered yet: the cart stays until Paystack confirms the payment (the order page then clears it)
    store.set('sl-pending', { id: j.id, at: Date.now(), total: j.total, last: { packs: { ...packs }, cart: { ...cart }, designs:designEntries, at: Date.now() } });
    btn.textContent = 'Opening Paystack…'; location.href = j.url;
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
// Buy now: just this one product (+ the free sticker) -> Paystack -> back to the order page. The cart is left as it is.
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
      <p class="small ckn">You'll pay on Paystack, then come straight back here to see your order. We WhatsApp you about delivery.</p></form></div>`;
  $('#qb-x').onclick = () => box.hidden = true;
  if ($('#qb-fr')) $('#qb-fr').onclick = e => { const b = e.target.closest('[data-free]'); if (!b) return; pickFree(b.dataset.free, true); box.querySelectorAll('#qb-fr .fc').forEach(x => x.classList.toggle('on', x.dataset.free === freeCode() || x.dataset.free === 'skip' && !freeCode())); const f = FREE.find(x => x.code === freeCode()); if ($('#qb-fn')) $('#qb-fn').textContent = f ? f.name + ' · FREE' : 'skipped'; };
  $('#qb-f').onsubmit = async e => { e.preventDefault();
    who = { ...who, name: $('#q-name').value.trim(), phone: $('#q-phone').value.trim(), loc: $('#q-loc').value.trim() }; store.set('sl-who', who);
    const qerr = (f, m) => { $('#qf-' + f).classList.toggle('err', !!m); let el = $('#qe-' + f); if (!el) { el = Object.assign(document.createElement('small'), { className: 'fe', id: 'qe-' + f }); $('#qf-' + f).appendChild(el); $('#q-' + f).setAttribute('aria-describedby', 'qe-' + f); } el.textContent = m || ''; };
    qerr('name'); qerr('phone');
    if (!who.name || who.name.length < 2) { qerr('name', 'Add your name so we know whose order it is'); $('#q-name').focus(); return; }
    if (!phoneOk(who.phone || '')) { qerr('phone', 'Use a WhatsApp number like 024 123 4567'); $('#q-phone').focus(); return; }
    const btn = $('#qb-go'); btn.disabled = true; btn.textContent = 'Opening Paystack…';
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
$('#bar-go').onclick = () => openCart(true); $('#bar').querySelector('.t').onclick = openCart; $('#t-cart').onclick = openCart; $('#nv-cart').onclick = openCart;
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
const prodSkin = s => ({ key: 'skin~' + s[0], kind: 'skin', id: s[0], name: s[1], cat: SKCATN[SKTAG[s[0]]] || 'Laptop skin', catId: 'skins', img: `skins/${s[0]}-s.${IX}`, price: SKINP.S.price, from: 1, isNew: NEWSKIN.has(s[0]),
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
    : `<img src="${x.img}" alt="${esc(x.name)}" loading="${i < 8 ? 'eager' : 'lazy'}" decoding="async">`;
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
let SHOPF = store.get('sl-shopf', 'all'), SHOPN = 24;
const skinThemes = () => Object.entries(SKCATN).filter(([k]) => shopSkins().some(x => SKTAG[x[0]] === k));
const prodOfItem = x => !x ? null : x.type === 'pack' && PK[x.k] ? prodPack(PK[x.k]) : x.type === 'skin' && SKIN[x.k.slice(3)] ? prodSkin(SKIN[x.k.slice(3)]) : x.type === 'decal' && DEC[x.k.slice(3)] ? prodDecal(DEC[x.k.slice(3)]) : null;
// recently viewed: packs and skins this phone opened, newest first
const seen = k => store.set('sl-viewed', [k, ...(store.get('sl-viewed', []) || []).filter(x => x !== k)].slice(0, 12));
const viewed = (n = 4, skip) => (store.get('sl-viewed', []) || []).filter(k => k !== skip).map(k => prodOfItem(itemOf(k))).filter(Boolean).slice(0, n);
// Add to cart / Get this look work on every page that shows product cards
document.addEventListener('click', e => { const a = e.target.closest('[data-add]'); if (a) { e.preventDefault(); addProduct(a.dataset.add); return; } if (e.target.closest('[data-idea]')) { e.preventDefault(); openInspo(); } });
function shopList(f) {
  if (f === 'skins') return byRank(shopSkins().map(prodSkin));
  if (f === 'art') return DECALS.map(prodDecal);
  if (f.startsWith('skin:')) return shopSkins().filter(x => SKTAG[x[0]] === f.slice(5)).map(prodSkin);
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
  const hit = new Set(searchItems(q).map(x => x.type === 'skin' ? 'skin~' + x.k.slice(3) : x.type === 'decal' ? 'dc~' + x.k.slice(3) : x.k));
  return list.filter(x => hit.has(x.key) || words.every(w => `${x.name} ${x.cat} ${x.note} ${x.id}`.toLowerCase().includes(w)));
}
function shopGrid() {
  const base = shopList(SHOPF), all = shopMatches(base, SHOPQ), g = $('#g-grid'); let n = 0;
  if (SHOPIO) SHOPIO.disconnect();
  $('#g-count').textContent = `${all.length} ${all.length === 1 ? 'design' : 'designs'}${SHOPQ ? ` for “${SHOPQ}”` : ''}`;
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
function categoryStickerItems(){return D.cats.filter(c=>c.id!=='xl'&&c.id!=='mix').map(c=>{const p=(c.packs||[]).map(id=>PK[id]).find(x=>x&&x.items&&x.items.length),it=p&&p.items.find(x=>!isFree(x[0])&&CODE[x[0]]);return p&&it?{category:c.name||c.id,pack:p,item:it}:null;}).filter(Boolean);}
function heroStickerCarousel(items){if(!items.length)return '';return `<section class="hero-warp" aria-label="One featured sticker from each category"><div class="hero-warp-stage" id="hero-warp-stage" tabindex="0" role="region" aria-label="Featured sticker carousel"><div class="hero-warp-ring" id="hero-warp-ring">${items.map((x,i)=>`<a class="hero-warp-card" href="#${esc(x.pack.id)}" data-hero-index="${i}" aria-label="${esc(x.category)}: ${esc(x.item[0])}"><span class="hero-warp-art">${spr(x.pack,x.item,170)}</span><span class="hero-warp-copy"><small>${esc(x.category)}</small><b>${esc(x.pack.nice||x.pack.name)}</b></span></a>`).join('')}</div><div class="hero-warp-count" id="hero-warp-count">01 / ${String(items.length).padStart(2,'0')}</div><div class="hero-warp-controls"><button type="button" data-hero-step="-1" aria-label="Previous category sticker">←</button><button type="button" data-hero-step="1" aria-label="Next category sticker">→</button></div></div><p class="hero-warp-note">One sticker from every category · tap a card to shop that pack</p></section>`;}
function wireHeroStickerCarousel(items){const stage=$('#hero-warp-stage'),ring=$('#hero-warp-ring');if(!stage||!ring||!items.length)return()=>{};const cards=[...ring.querySelectorAll('.hero-warp-card')],n=cards.length;let active=0,timer=0,visible=true,startX=null,baseX=0;const mod=(a,m)=>((a%m)+m)%m;const draw=()=>{cards.forEach((card,i)=>{const d=mod(i-active+n/2,n)-n/2,abs=Math.abs(d),x=d*Math.min(stage.clientWidth*.68,220),z=-abs*75;card.style.transform=`translate3d(${x}px,0,${z}px) rotateY(${d*-22}deg) rotateZ(${d*1.5}deg) scale(${Math.max(.78,1-abs*.055)})`;card.style.opacity=abs>2.5?'0':'1';card.style.zIndex=String(50-Math.round(abs*5));});$('#hero-warp-count').textContent=`${String(active+1).padStart(2,'0')} / ${String(n).padStart(2,'0')} · ${items[active].category}`;};const set=i=>{active=mod(i,n);draw();};const stop=()=>{if(timer){clearInterval(timer);timer=0;}},start=()=>{if(!timer&&visible&&!matchMedia('(prefers-reduced-motion: reduce)').matches)timer=setInterval(()=>set(active+1),3600);};const buttons=[...stage.querySelectorAll('[data-hero-step]')],handlers=buttons.map(b=>{const f=()=>{stop();set(active+Number(b.dataset.heroStep));start();};b.addEventListener('click',f);return f;});const down=e=>{startX=e.clientX;baseX=active;},move=e=>{if(startX===null)return;const dx=startX-e.clientX;if(Math.abs(dx)>24){stop();set(baseX+Math.round(dx/150));}},up=()=>{if(startX===null)return;startX=null;start();};stage.addEventListener('pointerdown',down);stage.addEventListener('pointermove',move);stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);stage.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowDown'){e.preventDefault();stop();set(active+1);start();}else if(e.key==='ArrowLeft'||e.key==='ArrowUp'){e.preventDefault();stop();set(active-1);start();}});const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)start();else stop();});io.observe(stage);draw();start();return()=>{stop();io.disconnect();stage.removeEventListener('pointerdown',down);stage.removeEventListener('pointermove',move);stage.removeEventListener('pointerup',up);stage.removeEventListener('pointercancel',up);buttons.forEach((b,i)=>b.removeEventListener('click',handlers[i]));};}
function wireHeroStickerCarousel(items){const stage=$('#hero-warp-stage'),ring=$('#hero-warp-ring');if(!stage||!ring||!items.length)return()=>{};const cards=[...ring.querySelectorAll('.hero-warp-card')],n=cards.length;let active=0,raf=0,timer=0,visible=true,startX=null,dragged=false;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,mod=(x,m)=>((x%m)+m)%m;const draw=()=>{raf=0;const width=Math.min(stage.clientWidth*.44,250),height=width*1.12;cards.forEach((card,i)=>{const d=mod(i-active+n/2,n)-n/2,abs=Math.abs(d),x=d*width*.66,z=-abs*60,ry=d*-18;card.style.width=`${width}px`;card.style.height=`${height}px`;card.style.transform=`translate3d(${x}px,0,${z}px) rotateY(${ry}deg) rotateZ(${d*1.8}deg) scale(${abs===0?1:Math.max(.78,1-abs*.055)})`;card.style.opacity=abs>2.2?'0':'1';card.style.zIndex=String(100-Math.round(abs*5));});$('#hero-warp-count').textContent=`${String(active+1).padStart(2,'0')} / ${String(n).padStart(2,'0')} · ${items[active].category}`;};const set=i=>{active=mod(i,n);if(!raf)raf=requestAnimationFrame(draw);};const stop=()=>{if(timer){clearInterval(timer);timer=0;}},startAuto=()=>{if(reduced||timer||!visible)return;timer=setInterval(()=>set(active+1),3600);};const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)startAuto();else stop();});io.observe(stage);stage.querySelectorAll('[data-hero-step]').forEach(b=>b.onclick=()=>{stop();set(active+Number(b.dataset.heroStep));startAuto();});stage.addEventListener('pointerdown',e=>{startX=e.clientX;dragged=false;});stage.addEventListener('pointermove',e=>{if(startX===null)return;const dx=startX-e.clientX;if(Math.abs(dx)>18){dragged=true;stop();set(active+(dx>0?1:-1));startX=e.clientX;}});const end=()=>{startX=null;if(dragged)startAuto();};stage.addEventListener('pointerup',end);stage.addEventListener('pointercancel',end);stage.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowDown'){e.preventDefault();stop();set(active+1);startAuto();}else if(e.key==='ArrowLeft'||e.key==='ArrowUp'){e.preventDefault();stop();set(active-1);startAuto();}});draw();startAuto();return()=>{stop();io.disconnect();};}
function stickerWheel(list){if(!list.length)return '';return `<section class="sticker-wheel" id="sticker-wheel" aria-label="Sticker packs to swipe through"><div class="wheel-head"><div><span class="journey-k">Sticker picks</span><h2>Find your <em>people.</em></h2><p>Slide through packs. Tap one to see what’s inside.</p></div><div class="wheel-controls"><button type="button" data-wheel="-1" aria-label="Previous sticker packs">←</button><button type="button" data-wheel="1" aria-label="Next sticker packs">→</button></div></div><div class="wheel-track" id="sticker-wheel-track">${list.map((p,i)=>`<a class="wheel-card" href="#${esc(p.id)}" style="--tilt:${i%2?'2deg':'-2deg'}"><div class="wheel-card-art" style="--card-bg:${esc(p.bg||'#171717')}"><img src="${sh(p.id,'sheets-sm')}" alt="${esc(p.nice)} sticker sheet" loading="lazy"></div><span class="wheel-card-meta"><small>${esc((CAT[p.cat]||{}).name||'Sticker pack')}</small><b>${esc(p.nice)}</b><i>${p.a5?`from ${CUR}${p.p5}`:`${CUR}${p.price}`}</i></span><span class="wheel-card-arrow">↗</span></a>`).join('')}</div><div class="wheel-foot"><span>${list.length} sticker packs · swipe to explore</span><a href="#explore">See every design →</a></div></section>`;}
const skinPalette = s => ({heroes:['#ff714a','#581627'],anime:['#e98bbd','#40224f'],code:['#55d8d0','#124558'],cars:['#8db6ff','#152c58'],girly:['#ff92ba','#59273b'],street:['#ffab60','#5a2c17'],art:['#8ee3a1','#164c43']}[SKTAG[s[0]]||'art']);
function skinShowcaseV2(list){if(!list.length)return '';return `<section class="skin-cosmos" id="skin-showcase" style="--skin-glow:#86dfca;--skin-deep:#173f45" aria-label="Laptop skin wheel showcase"><div class="skin-wheel-head"><span class="journey-k">${list.length} laptop skins · Skin Lab collection</span><h2>Pick a skin.<br><em>Turn the wheel.</em></h2><p>Swipe horizontally on mobile, drag or scroll on desktop. Tap the front skin to try it on your laptop.</p><div class="skin-wheel-index" id="skin-wheel-index" aria-live="polite"></div><a class="journey-open" href="#explore" data-f="skins">Browse all skins <b>↗</b></a></div><div class="skin-wheel-stage" id="skin-wheel-stage" tabindex="0" role="region" aria-label="Rotating wheel of featured laptop skins. Scroll is not trapped at either end."><div class="skin-wheel-ring" id="skin-wheel-ring">${list.map((s,i)=>{const [glow,deep]=skinPalette(s);return `<a class="skin-wheel-card" href="/design/?skin=${encodeURIComponent(s[0])}" data-skin-index="${i}" aria-label="Try ${esc(s[1])} in Design Studio"><span class="skin-wheel-art" style="--skin-glow:${glow};--skin-deep:${deep}"><img src="skins/${s[0]}-s.${IX}" alt="${esc(s[1])} laptop skin" loading="lazy"></span><span class="skin-wheel-name"><small>${esc(SKTAG[s[0]]||'laptop skin')}</small><b>${esc(s[1])}</b><i>Try in 3D ↗</i></span></a>`;}).join('')}</div><div class="skin-wheel-center" id="skin-wheel-center">SKIN LAB<br><b>TOP ${list.length}</b></div><div class="skin-wheel-title" id="skin-wheel-title" aria-hidden="true"></div><div class="skin-wheel-controls"><button type="button" data-skin-turn="-1" aria-label="Previous laptop skin">←</button><span id="skin-wheel-count">01 / ${String(list.length).padStart(2,'0')}</span><button type="button" data-skin-turn="1" aria-label="Next laptop skin">→</button></div></div><p class="skin-wheel-description">Nine laptop skins, one by one. Choose a look and open it in Design Studio to try it on your exact laptop before ordering.</p><div class="skin-cosmos-bottom"><span>Scroll or swipe to turn · tap a card to try it</span><span>${list.length} featured laptop skins</span></div></section>`;}
let skinWheelCleanup=null;
function wireHomeSkinWheel(){const stickerTrack=$('#sticker-wheel-track');if(stickerTrack)app.querySelectorAll('[data-wheel]').forEach(b=>b.onclick=()=>stickerTrack.scrollBy({left:+b.dataset.wheel*(stickerTrack.clientWidth*.78),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}));const stage=$('#skin-wheel-stage'),ring=$('#skin-wheel-ring'),section=$('#skin-showcase');if(!stage||!ring||!section)return()=>{};const cards=[...ring.querySelectorAll('.skin-wheel-card')],n=cards.length,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;let turn=0,target=0,raf=0,dragStart=null,dragBase=0,dragTouch=false,wheelTimer=0,autoTimer=0;const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mod=(v,m)=>((v%m)+m)%m,lerp=(a,b,t)=>a+(b-a)*t;
    const paint=()=>{raf=0;turn+=(target-turn)*(reduced?1:.12);if(Math.abs(target-turn)<.0005)turn=target;const morph=clamp(turn,0,1),position=Math.max(0,turn-1),mobile=stage.clientWidth<640,cardW=Math.min(stage.clientHeight*.38*1.45,stage.clientWidth*(mobile?.55:.34)),cardH=cardW/1.45,ringR=cardH*1.14,drumR=cardH*2.22,bow=cardH*1.82;ring.style.transform=`translateZ(${-morph*drumR}px)`;cards.forEach((card,i)=>{const d=i-position,ringDeg=d*(360/n),drumDeg=d*40,bowX=-bow*(1-Math.cos(drumDeg*Math.PI/180)),scale=morph>.5?clamp(1-Math.abs(d)*.1,.72,1):.76;card.style.setProperty('--cw',`${cardW}px`);card.style.setProperty('--ch',`${cardH}px`);card.style.transform=`translateX(${morph*bowX}px) rotateZ(${(1-morph)*ringDeg}deg) translateY(${-(1-morph)*ringR}px) rotateX(${morph*drumDeg}deg) translateZ(${morph*drumR}px) scale(${scale})`;card.style.opacity=morph>.5&&Math.abs(d)>1.6?'0':'1';card.style.zIndex=String(100-Math.round(Math.abs(d)*5));});const active=clamp(Math.round(position),0,n-1),skin=list[active],[glow,deep]=skinPalette(skin);section.style.setProperty('--skin-glow',glow);section.style.setProperty('--skin-deep',deep);$('#skin-wheel-title').textContent=skin[1];$('#skin-wheel-title').style.opacity=String(morph);$('#skin-wheel-center').style.opacity=String(1-morph);$('#skin-wheel-index').textContent=`Skin ${String(active+1).padStart(2,'0')} · ${esc(skin[1])}`;$('#skin-wheel-count').textContent=`${String(active+1).padStart(2,'0')} / ${String(n).padStart(2,'0')}`;if(!reduced&&Math.abs(target-turn)>.0005)raf=requestAnimationFrame(paint);};
   const set=t=>{target=clamp(t,0,n);if(!raf)raf=requestAnimationFrame(paint);};const manualAtEnd=dir=>{const pos=Math.max(0,target-1),active=mod(Math.round(pos),n);return dir>0&&target>=n||dir<0&&active===0&&target<=1;};
   const settle=()=>set(target>0&&target<1?1:Math.round(target));
   const onWheel=e=>{const delta=Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:e.deltaX,dir=Math.sign(delta);if(!dir||manualAtEnd(dir))return;e.preventDefault();set(target+delta/650);clearTimeout(wheelTimer);wheelTimer=setTimeout(settle,140);};stage.addEventListener('wheel',onWheel,{passive:false});
   const onDown=e=>{dragTouch=e.pointerType==='touch';dragStart=dragTouch?e.clientX:e.clientY;dragBase=target;if(!dragTouch)stage.setPointerCapture(e.pointerId);};const onMove=e=>{if(dragStart===null)return;const delta=dragTouch?dragStart-e.clientX:dragStart-e.clientY;if(dragTouch&&Math.abs(delta)<5)return;set(dragBase+delta/(dragTouch?260:520));};stage.addEventListener('pointerdown',onDown);stage.addEventListener('pointermove',onMove);const endDrag=()=>{if(dragStart===null)return;dragStart=null;settle();};stage.addEventListener('pointerup',endDrag);stage.addEventListener('pointercancel',endDrag);
   const onKey=e=>{if(e.key==='ArrowDown'||e.key==='ArrowRight'){e.preventDefault();set(target+1);}else if(e.key==='ArrowUp'||e.key==='ArrowLeft'){e.preventDefault();set(Math.max(0,target-1));}};stage.addEventListener('keydown',onKey);const arrowButtons=[...stage.querySelectorAll('[data-skin-turn]')],arrowHandlers=arrowButtons.map(b=>{const f=()=>set(Math.max(0,target+Number(b.dataset.skinTurn)));b.addEventListener('click',f);return f;});
   let visible=true;const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible&&!reduced&&!autoTimer)autoTimer=setInterval(()=>{if(!document.hidden&&dragStart===null){if(target>=n){clearInterval(autoTimer);autoTimer=0;}else set(target+1);}},4200);else if(!visible&&autoTimer){clearInterval(autoTimer);autoTimer=0;}});io.observe(stage);paint();return()=>{io.disconnect();clearTimeout(wheelTimer);if(autoTimer)clearInterval(autoTimer);stage.removeEventListener('wheel',onWheel);stage.removeEventListener('pointerdown',onDown);stage.removeEventListener('pointermove',onMove);stage.removeEventListener('pointerup',endDrag);stage.removeEventListener('pointercancel',endDrag);stage.removeEventListener('keydown',onKey);arrowButtons.forEach((b,i)=>b.removeEventListener('click',arrowHandlers[i]));};}
let glassCleanup=null,homeSkinWheelCleanup=null,heroStickerCleanup=null;
function initGlassHero(canvas){
  if(!canvas)return()=>{};
  const host=canvas.parentElement;host.style.display='block';const gl=canvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false});
  if(!gl)return()=>{host.style.display='none';};
  const vertex='attribute vec2 a; void main(){gl_Position=vec4(a,0.0,1.0);}',fragment=`precision highp float;uniform vec2 uRes;uniform float uTime;uniform float uCols;uniform vec2 uMouse;uniform float uLamp;uniform vec3 uGlow;uniform vec3 uDeep;uniform vec3 uGround;float light(vec2 p){float v=0.0;for(int i=0;i<3;i++){float f=float(i);float y=.5+.3*sin(p.x*(.9+f*.32)+uTime*(.22+f*.06)+f*2.0)+.1*sin(p.x*2.4-uTime*.25+f);float dy=abs((p.y-y)/.022);v+=exp(-(dy*dy))*(1.0-f*.18);}vec2 m=uMouse/uRes.y;v+=exp(-dot(p-m,p-m)/.014)*1.1*uLamp;return v;}void main(){vec2 p=gl_FragCoord.xy/uRes.y;float aspect=uRes.x/uRes.y,size=aspect/uCols;vec2 id=floor(p/size),q=(fract(p/size)-.5)*2.0,aq=abs(q);float sx=pow(aq.x,8.0),sy=pow(aq.y,8.0),sq=pow(sx+sy,.125),d=sq-.91;if(d>0.0){gl_FragColor=vec4(uGround,.16);return;}float edge=clamp(1.0+d/.48,0.0,1.0);vec2 n=normalize(sign(q+vec2(.0001))*pow(aq+vec2(.0001),vec2(7.0)));float bend=pow(edge,2.0);vec2 center=(id+.5)*size,look=center+q*size*.48-n*bend*size*.72;float L=light(look),face=light(center+q*size*.3)*.25,rim=L*pow(edge,1.35)*2.3;vec3 col=uGround+uDeep*(face+.08)+uGlow*(rim+face*.45)+vec3(1.0)*pow(max(rim-1.0,0.0),2.0)*.24;col*=.9+.1*(.5+.5*q.y);gl_FragColor=vec4(col,.78);}`;
  const compile=(type,source)=>{const sh=gl.createShader(type);if(!sh)return null;gl.shaderSource(sh,source);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){gl.deleteShader(sh);return null;}return sh;};
  const vs=compile(gl.VERTEX_SHADER,vertex),fs=compile(gl.FRAGMENT_SHADER,fragment);if(!vs||!fs)return()=>{};
  const program=gl.createProgram();if(!program)return()=>{};gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return()=>{};gl.useProgram(program);
  const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const attr=gl.getAttribLocation(program,'a');gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);const U=name=>gl.getUniformLocation(program,name),u={res:U('uRes'),time:U('uTime'),cols:U('uCols'),mouse:U('uMouse'),lamp:U('uLamp')};
  const rgb=hex=>{const n=parseInt(hex.slice(1),16);return[((n>>16)&255)/255,((n>>8)&255)/255,(n&255)/255];};gl.uniform3f(U('uGlow'),...rgb('#ffd21f'));gl.uniform3f(U('uDeep'),...rgb('#8d401b'));gl.uniform3f(U('uGround'),...rgb('#080909'));
  let raf=0,alive=true,visible=true,last=0,time=3,scale=1;const pointer={x:0,y:0,tx:0,ty:0,lamp:0,targetLamp:0},reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,coarse=!matchMedia('(hover: hover) and (pointer: fine)').matches;
  const resize=()=>{scale=Math.min(devicePixelRatio||1,coarse?.6:.85);canvas.width=Math.max(1,Math.round(host.clientWidth*scale));canvas.height=Math.max(1,Math.round(host.clientHeight*scale));gl.viewport(0,0,canvas.width,canvas.height);gl.uniform2f(u.res,canvas.width,canvas.height);gl.uniform1f(u.cols,host.clientWidth<640?5:8);};
  const draw=()=>{gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1f(u.time,time);gl.uniform2f(u.mouse,pointer.x,pointer.y);gl.uniform1f(u.lamp,pointer.lamp);gl.drawArrays(gl.TRIANGLES,0,3);};
  const tick=now=>{raf=0;if(!alive||!visible||document.hidden)return;const dt=last?Math.min(.1,(now-last)/1000):.016;if(coarse&&now-last<40){raf=requestAnimationFrame(tick);return;}last=now;time+=dt*.32;pointer.x+=(pointer.tx-pointer.x)*.12;pointer.y+=(pointer.ty-pointer.y)*.12;pointer.lamp+=(pointer.targetLamp-pointer.lamp)*.07;draw();raf=requestAnimationFrame(tick);};
  const start=()=>{if(reduced){draw();return;}if(!raf&&alive)raf=requestAnimationFrame(tick);},move=e=>{const r=host.getBoundingClientRect();pointer.tx=(e.clientX-r.left)*scale;pointer.ty=(r.bottom-e.clientY)*scale;if(!pointer.lamp){pointer.x=pointer.tx;pointer.y=pointer.ty;}pointer.targetLamp=1;},leave=()=>pointer.targetLamp=0;
  const ro=new ResizeObserver(()=>{resize();draw();});ro.observe(host);const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)start();});io.observe(host);const visibility=()=>{if(!document.hidden)start();},pointerOut=e=>{if(!e.relatedTarget)leave();};document.addEventListener('visibilitychange',visibility);window.addEventListener('pointermove',move,{passive:true});window.addEventListener('pointerout',pointerOut,{passive:true});resize();draw();start();
  return()=>{alive=false;cancelAnimationFrame(raf);ro.disconnect();io.disconnect();document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pointermove',move);window.removeEventListener('pointerout',pointerOut);host.style.display='none';};
}
let HOME_SKIN_IDS=[],HOME_SKIN_AUTOMATIC=true;
function vHome() {
  if(glassCleanup){glassCleanup();glassCleanup=null;}
  if(homeSkinWheelCleanup){homeSkinWheelCleanup();homeSkinWheelCleanup=null;}
  if(heroStickerCleanup){heroStickerCleanup();heroStickerCleanup=null;}
  SHOPF = 'all'; SHOPQ = '';   // the shop always opens on everything
  const cats = D.cats.filter(c => c.packs.some(id => PK[id]));
  const chips = [['all', 'All'], ['packs', 'Sticker packs'], ['skins', 'Laptop skins'], ['art', ART], ['singles', 'Single stickers'], ...cats.map(c => [c.id, c.name]), ...skinThemes().map(([k, n]) => ['skin:' + k, `${n} skins`])];
  const rv=viewed(4),wheelIds=[...new Set([...TOP_PACKS,...FEED].filter(id=>PK[id]))].slice(0,10),wheelPacks=wheelIds.map(id=>PK[id]).filter(Boolean),categoryStickers=categoryStickerItems(),featureIds=HOME_SKIN_AUTOMATIC?[...new Set([...HOME_SKIN_IDS,...SKINS.filter(s=>/^sk-/.test(s[0])).map(s=>s[0]),...SKINS.filter(s=>s[2]==='photo').map(s=>s[0])])].slice(0,9):HOME_SKIN_IDS.slice(0,9),featureSkins=featureIds.map(id=>SKIN[id]).filter(Boolean);
  app.innerHTML = `<nav class="ux-rail" aria-label="Quick shop navigation"><a href="#explore">Shop stickers</a><a href="#stickers">Build a pack</a><a href="/design/">Design your laptop</a><a href="#inspo">Get ideas</a><a href="#contact">Contact</a></nav><section class="journey"><div class="journey-copy"><span class="journey-k">Skin Lab · made in Accra</span><h1>Your laptop.<br><em>Your rules.</em></h1><p>Characters you love. Teams you back. Inside jokes only your friends get. Make your laptop feel like yours.</p><div class="journey-prices"><b>STICKERS FROM GH₵3</b><span>Printed in Accra · MoMo &amp; card accepted</span></div></div>${heroStickerCarousel(categoryStickers)}<div class="journey-actions" aria-label="Choose where to start"><a class="journey-action primary" href="#explore"><span class="ja-no">01</span><span><b>Find your stickers</b><small>Search 1,700+ designs</small></span><i>↗</i></a><a class="journey-action" href="#stickers"><span class="ja-no">02</span><span><b>Build your own pack</b><small>Your picks, one sheet</small></span><i>↗</i></a><a class="journey-action" href="/design/\"><span class="ja-no">03</span><span><b>Design your laptop</b><small>Try skins and stickers in 3D</small></span><i>↗</i></a><span class="journey-free">Free sticker is optional. Skip it if it’s not your thing.</span></div></section>
      ${stickerWheel(wheelPacks)}${skinShowcaseV2(featureSkins)}${myOrders()}${lastOrder()}
    <section class="gal" id="explore" aria-label="All products">
      <div id="fbar-s" aria-hidden="true"></div><div class="fbar" id="fbar"><label class="fsearch"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><span class="sr">Search the shop</span>
        <input id="g-q" type="search" enterkeyhint="search" autocomplete="off" placeholder="Search stickers, skins, Laptop Art… e.g. anime, Messi, code"><button type="button" class="fx" id="g-x" hidden aria-label="Clear search">×</button></label>
        <div class="chips" id="g-chips" role="tablist" aria-label="Categories">${chips.map(([k, n]) => `<button type="button" role="tab" data-f="${esc(k)}" class="${k === 'all' ? 'on' : ''}" aria-selected="${k === 'all'}">${esc(n)}</button>`).join('')}</div></div>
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
  const setF = f => { SHOPF = f; app.querySelectorAll('#g-chips [data-f]').forEach(b => { const on = b.dataset.f === f; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); if (on) b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }); shopGrid(); };
  $('#g-chips').onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; setF(b.dataset.f); const t = $('#explore').getBoundingClientRect().top; if (t < 0) $('#explore').scrollIntoView(); };
  let qt = 0; $('#g-q').oninput = e => { clearTimeout(qt); qt = setTimeout(() => { SHOPQ = e.target.value.trim(); $('#g-x').hidden = !SHOPQ; shopGrid(); }, 120); };
  $('#g-q').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
  $('#g-x').onclick = () => { $('#g-q').value = ''; SHOPQ = ''; $('#g-x').hidden = true; shopGrid(); $('#g-q').focus(); };
  glassCleanup=initGlassHero(document.querySelector('#glass-backdrop-canvas'));heroStickerCleanup=wireHeroStickerCarousel(categoryStickers);
  app.querySelectorAll('.skin-cosmos-actions [data-f]').forEach(b=>b.onclick=e=>{e.preventDefault();setF(b.dataset.f);$('#explore').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});});
  homeSkinWheelCleanup=wireHomeSkinWheel();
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
  if (s[2] === 'photo') { const im = await new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = `skins/${id}${W > 700 ? '' : '-s'}.${IX}`; });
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
const XP = { kb: 50, tp: 30, decal: 30 };   // keyboard-area skin, trackpad (mouse pad) skin, vinyl decal (same numbers as the server's price list)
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
  if (k.startsWith('sk:')) { const s = SKIN[k.slice(3)]; return s && { k, type: 'skin', name: `${s[1]} skin`, img: `skins/${s[0]}-s.${IX}`, price: SKINP.S.price, from: 1, href: '#skin-' + s[0], tag: SKTAG[s[0]] || '', cat: 'Skins' }; }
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
function searchItems(q) { const words = q.toLowerCase().replace(/[^\p{L}\p{N}+#\s-]/gu, ' ').split(/\s+/).filter(Boolean).map(w => SYN[w] || w); if (!words.length) return [];
  return IDX().map(r => { let s = 0; for (const w of words) { const i = r.text.indexOf(w); if (i < 0) return null; s += i === 0 ? 4 : r.text[i - 1] === ' ' ? 3 : 1; } return { r, s: s + (POP.has(r.k) ? 1 : 0) }; })
    .filter(Boolean).sort((a, b) => b.s - a.s).map(x => itemOf(x.r.k)).filter(Boolean); }
let SF = { type: '', cat: '', max: 0, size: '', newOnly: false, sort: 'best' };
function vSearch(q0) {
  const recent = store.get('sl-recent', []) || [];
  app.innerHTML = `<section class="sec" style="padding-top:14px"><div class="crumb"><a href="#">Shop</a> / <span>Search</span></div>
    <label class="sbig"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><input id="sq" type="search" enterkeyhint="search" placeholder="Search anime, football, gaming, coding…" value="${esc(q0 || '')}" aria-label="Search stickers, skins and decals" autocomplete="off"></label>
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
    const q = inp.value.trim(); let res = q ? searchItems(q) : [...D.packs.filter(p => !p.free).map(p => itemOf(p.id)), ...SKINS.filter(s => s[2] === 'photo').map(s => itemOf('sk:' + s[0])), ...DECALS.map(d => itemOf('dc:' + d[0]))].filter(Boolean);
    if (SF.type) res = res.filter(x => x.type === SF.type); if (SF.cat) res = res.filter(x => x.cat === SF.cat); if (SF.max) res = res.filter(x => x.price <= SF.max);
    if (SF.size) res = res.filter(x => x.type === 'pack' && (SF.size === 'A4' ? !['A3', 'XL'].includes(x.size) : x.size === SF.size)); if (SF.newOnly) res = res.filter(x => x.isNew || (x.type === 'skin' && NEWSKIN.has(x.k.slice(3))) || x.type === 'decal');
    const sorters = { pop: (a, b) => (POP.has(b.k) - POP.has(a.k)) || (POPL.indexOf(a.k) - POPL.indexOf(b.k)), new: (a, b) => (b.isNew || 0) - (a.isNew || 0) || (b.type === 'decal') - (a.type === 'decal'), lo: (a, b) => a.price - b.price, hi: (a, b) => b.price - a.price, az: (a, b) => a.name.localeCompare(b.name) };
    if (sorters[SF.sort]) res = [...res].sort(sorters[SF.sort]);
    const nf = [SF.type, SF.cat, SF.max, SF.size, SF.newOnly].filter(Boolean).length; $('#sfn').textContent = nf ? nf : '';
    ['sft', 'sfc', 'sfz', 'sfm'].forEach((id, i) => { const v = String([SF.type, SF.cat, SF.size, SF.max || 0][i]); $('#' + id).querySelectorAll('.chip').forEach(c => { const on = c.dataset.v === v || (c.dataset.v === '' && !v) || (id === 'sfm' && c.dataset.v === v); c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); }); });
    $('#srec').innerHTML = !q && recent.length ? `<div class="rec"><span class="lbl">Recent searches</span>${recent.map(r => `<button type="button" class="chip" data-q="${esc(r)}">${esc(r)}</button>`).join('')}<button type="button" class="lnk" id="srx">Clear history</button></div>` : '';
    $('#sres').innerHTML = res.length ? `<p class="lbl" style="margin:10px 0">${res.length} result${res.length > 1 ? 's' : ''}${q ? ` for “${esc(q)}”` : ''}</p><div class="pgrid">${res.slice(0, 120).map(x => { const pr = prodOfItem(x); return pr ? prodCard(pr) : itemCard(x); }).join('')}</div>`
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
  pick('sft', 'type'); pick('sfc', 'cat'); pick('sfz', 'size'); pick('sfm', 'max', 1);
  $('#sfnw').checked = SF.newOnly; $('#sfnw').onchange = e => { SF.newOnly = e.target.checked; draw(); };
  $('#sso').value = SF.sort; $('#sso').onchange = e => { SF.sort = e.target.value; draw(); };
  $('#sfr').onclick = () => { SF = { type: '', cat: '', max: 0, size: '', newOnly: false, sort: SF.sort }; $('#sfnw').checked = false; draw(); };
  draw(); if (!q0) setTimeout(() => inp.focus(), 60);
}

// ---------- saved list ----------
// ---------- Build your own pack: every sticker as a single, by category; tap to add, they print on the customer's own sheet ----------
const pickAll = () => { const seen = new Set(), out = []; for (const c of D.cats) { if (c.id === 'xl' || c.id === 'mix') continue; for (const id of c.packs) { const p = PK[id]; if (!p || p.free) continue;
  for (const it of p.items) { const code = it[0]; if (seen.has(code) || isFree(code) || !CODE[code]) continue; seen.add(code); out.push({ code, p, it, cat: c.id }); } } } return out; };
let PICKF = 'all', PICKQ = '', PICKIO = null;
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
  const stat = () => { const ns = nSingles(), sub = ns * PRICE, short = Math.max(0, MIN_SINGLES - singlesSub()), need = Math.ceil(short / PRICE), el = $('#pk-st'); if (!el) return;
    el.innerHTML = ns ? `<span class="pk-progress"><b>${ns}</b> picked · ${CUR}${sub}<i class="pk-meter"><i style="width:${Math.min(100,Math.round((singlesSub()/MIN_SINGLES)*100))}%"></i></i></span>${short > 0 && !nPacks() ? `<span class="pk-need">Add ${need} more to order</span>` : '<a class="pk-go" href="#cart">See my sheet →</a>'}` : '<span class="pk-hint">Tap stickers to start your pack</span>'; };
  draw(); stat();
  grid.onclick = e => { const t = e.target.closest('[data-pk]'); if (!t) return; const c = t.dataset.pk; toggle(c); const on = !!cart[c]; t.classList.toggle('on', on); t.setAttribute('aria-pressed', on); if (on) { t.classList.remove('pop'); void t.offsetWidth; t.classList.add('pop'); } stat(); };
  $('#pk-chips').onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; PICKF = b.dataset.f; $('#pk-chips').querySelectorAll('[data-f]').forEach(x => x.classList.toggle('on', x === b)); history.replaceState(null, '', PICKF === 'all' ? '#stickers' : '#stickers=' + PICKF); draw(); const top = $('#pk-bar').getBoundingClientRect().top + scrollY - 70; if (scrollY > top) scrollTo(0, top); };
  let qt; $('#pk-q').oninput = e => { clearTimeout(qt); qt = setTimeout(() => { PICKQ = e.target.value.trim(); draw(); }, 180); };
  const ch = $('#pk-chips .on'); if (ch) ch.scrollIntoView({ inline: 'center', block: 'nearest' });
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
    ok(mockCache[key] = c.toDataURL('image/jpeg', .86)); }; im.onerror = () => ok(''); im.src = `skins/${id}-s.${IX}`; }); }
function skinsGrid() {
  const photos = SKINS.filter(s => s[2] === 'photo' && (!SKC || SKTAG[s[0]] === SKC)), pr = SKT === 'lap' ? `from ${CUR}${SKINP.S.price}` : `${CUR}${XP[SKT]}`;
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
  ['Ordering', [['How do I order?', 'Tap Buy now on any pack or skin (or add a few things to your cart), pick your free sticker, add your name, WhatsApp number and location, and pay on Paystack. You come straight back to your order page.'],
    ['Can I pick single stickers?', `Yes. Open any pack, tap the stickers you like (${CUR}${PRICE} each) and check out. We lay them out on one Skin Lab sheet for you.`],
    ['Can I design my own laptop?', 'Yes. In Design, pick your laptop model, then place skins and stickers on the lid, keyboard area and bottom at real size. Add it to the cart when you like it.']]],
  ['Payments', [['How do I pay?', 'Online with Paystack: Mobile Money (MTN, Telecel, AirtelTigo) or a bank card. Your payment is checked with Paystack before anything is printed.'],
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
function navOn(r) { const k = !r ? 'home' : r === 'inspo' || r === 'mine' ? 'inspo' : r === 'contact' || r === 'help' || r.startsWith('help-') ? 'contact' : r === 'account' || r === 'saved' || r.startsWith('saved=') ? '' : r === 'stickers' || r.startsWith('stickers=') ? 'pick' : 'shop';
  ['home', 'shop', 'pick', 'inspo', 'contact'].forEach(x => { const e = $('#nv-' + x); if (e) { e.classList.toggle('on', x === k); e.toggleAttribute('aria-current', x === k); } }); }
let cartAt = 0;   // a late re-render (live stickers loading) must not close a cart that was just opened
function finishRoute(r) { scrollTo(0, 0); ['home', 'design', 'inspo'].forEach(k => { $('#t-' + k).classList.toggle('on', k === 'home'); $('#nv-' + k).classList.toggle('on', k === 'home'); }); updBar(); savedBadge(); document.documentElement.classList.remove('nh'); navOn(route()); }
function render() {
  if(glassCleanup){glassCleanup();glassCleanup=null;}
  if(homeSkinWheelCleanup){homeSkinWheelCleanup();homeSkinWheelCleanup=null;}
  if(heroStickerCleanup){heroStickerCleanup();heroStickerCleanup=null;}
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
  if (r === 'cart') { history.replaceState(null, '', location.pathname); cartAt = Date.now(); vHome(); setTimeout(openCart, 50); } else if (r === 'inspo') vInspo(); else if (r === 'mine') vMine(); else if (r === 'categories') vCats(); else if (r.startsWith('order-')) vOrder(r); else if (r.startsWith('v-')) vView(r.slice(2)); else if (r.startsWith('o-')) vSealed(r.slice(2).split('.')[0]); else if (r.startsWith('unlock-')) vUnlock(r.slice(7)); else if (r === 'unlocked') vUnlock(store.get('sl-owner', '')); else if (CAT[r]) vCat(CAT[r]); else if (PK[r]) vPack(PK[r]); else vHome();
  scrollTo(0, 0);
  const tab = r === 'inspo' || r === 'mine' ? 'inspo' : r.startsWith('design') || r === 'studio' ? 'design' : 'home'; document.body.classList.toggle('is-design', tab === 'design' && r !== 'design-pick' && !!G.lap);
  ['home', 'design', 'inspo'].forEach(k => { $('#t-' + k).classList.toggle('on', tab === k); $('#nv-' + k).classList.toggle('on', tab === k); });
  updBar(); savedBadge(); document.documentElement.classList.remove('nh'); navOn(r);
}
// skins the owner adds in the admin (/api/skins): they join the shop, the studio, the cart and the feed like the built-in ones
function addAdminSkins(j) { let n = 0; for (const x of [...((j && j.skins) || [])].reverse()) { if (!/^sk-[a-z0-9-]+$/.test(x.id) || SKIN[x.id]) continue;
  const e = [x.id, String(x.name || 'New skin').slice(0, 40), 'photo']; SKINS.unshift(e); SKIN[x.id] = e; SKTAG[x.id] = x.tag || 'art'; NEWSKIN.add(x.id); n++; } return n; }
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
(() => { let done = 0; const go = () => { if (!done++) render(); };
  try { if (localStorage.getItem('sl-ix') === 'avif') { IX = 'avif'; return go(); } } catch (e) {}
  const t = new Image(); t.onload = () => { if (t.width === 2) { IX = 'avif'; try { localStorage.setItem('sl-ix', 'avif'); } catch (e) {} } go(); };
  t.onerror = go; setTimeout(go, 250); t.src = 'data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADrbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAAAAAAAOcGl0bQAAAAAAAQAAAB5pbG9jAAAAAEQAAAEAAQAAAAEAAAETAAAAKAAAAChpaW5mAAAAAAABAAAAGmluZmUCAAAAAAEAAGF2MDFDb2xvcgAAAABqaXBycAAAAEtpcGNvAAAAFGlzcGUAAAAAAAAAAgAAAAIAAAAQcGl4aQAAAAADCAgIAAAADGF2MUOBAAwAAAAAE2NvbHJuY2x4AAEADQAGgAAAABdpcG1hAAAAAAAAAAEAAQQBAoMEAAAAMG1kYXQSAAoIGAA2iAhoNCAyGhlHh4Yhh5555oAAAJBAyRxhSytNj1FFTqSg'; })();
})();
