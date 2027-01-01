// POST /api/order : a customer checks out. The server prices the cart from its own list and saves it as a CHECKOUT
// (checkouts/<id>-<secret>/), then starts the Moolre payment. Staff never see a checkout: the order is created in
// orders/ only after Moolre confirms the payment (confirmPayment in _lib.js), so unpaid carts never reach the admin.
import { put } from './_blob.js';
import { list } from './_blob.js';
import { catalogue } from './templates.js';
import { json, newId, secret, saveCheckout, startPayment, baseOf, payOn, priceOrder, limited, ghPhone, SITE } from './_lib.js';
import PR from './_prices.js';

const img = (d, max) => { if (typeof d !== 'string' || !d.startsWith('data:image/jpeg;base64,')) return null; const b = Buffer.from(d.slice(23), 'base64'); return b.length && b.length <= max ? b : null; };
  const str = (s, n) => String(s ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
  const num = (v,lo,hi,df=0) => Number.isFinite(+v)?Math.max(lo,Math.min(hi,+v)):df;

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'POST only' });
  if (!payOn()) return json(res, 503, { error: 'Online payment is switched off right now, so we cannot take orders here. Chat with us on WhatsApp and we will help you order', wa: true });
  if (limited(req, 'order', 30, 10 * 60e3)) return json(res, 429, { error: 'Too many orders from this phone in a short time. Wait a few minutes, or chat with us on WhatsApp' });
  const b = req.body || {};
  const name = str(b.name, 60), phone = ghPhone(b.phone), loc = str(b.loc, 80), note = str(b.note, 300);
  const email = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(str(b.email, 120)) ? str(b.email, 120) : '';
  if (name.length < 2) return json(res, 400, { error: 'Add your name', field: 'name' });
  if (!phone) return json(res, 400, { error: 'That WhatsApp number does not look right. Use e.g. 024 123 4567', field: 'phone' });
  const packs = Array.isArray(b.packs) ? b.packs.slice(0, 40).map(p => ({ key: str(p.key, 80), label: str(p.label, 90), size: str(p.size, 4), sheetSizes:Array.isArray(p.sheetSizes)?p.sheetSizes.slice(0,20).filter(x=>['A5','A4','A3'].includes(x)):[], n: +p.n || 0, q: Math.max(1, Math.min(20, +p.q || 1)), price: 0 })) : [];
  const singles = Array.isArray(b.singles) ? b.singles.slice(0, 300).map(s => ({ code: str(s.code, 12), q: Math.max(1, Math.min(99, +s.q || 1)), pack: str(s.pack, 60), img: /^https:\/\//.test(s.img || '') ? str(s.img, 300) : '' })) : [];
  const rawDesigns = Array.isArray(b.designs) ? b.designs.slice(0, 20) : b.design && typeof b.design === 'object' ? [b.design] : [];
  if (!packs.length && !singles.length && !rawDesigns.length) return json(res, 400, { error: 'The cart is empty' });
  const designs = [];
  for (const d of rawDesigns) {
    if (!d || typeof d !== 'object') continue;
    const design = { cartId:str(d.cartId,60),q:Math.max(1,Math.min(99,+d.q||1)),line:str(d.line,300),laptop:str(d.laptop,80),packName:str(d.packName,60),li:Number.isInteger(+d.li)?Math.max(0,Math.min(500,+d.li)):null,scr:num(d.scr,0,20,0),col:str(d.col,30),size:str(d.size,4),n:Math.max(0,Math.min(300,+d.n||0)),skins:Array.isArray(d.skins)?d.skins.slice(0,4).map(x=>str(x,40)):[],skinSize:/^[SMLC]$/.test(d.skinSize)?d.skinSize:'',layout:Array.isArray(d.layout)?d.layout.slice(0,300).map(l=>({c:str(l.c,20),x:num(l.x,0,500,0),y:num(l.y,0,500,0),w:num(l.w,0,400,0),h:num(l.h,0,400,0),editorW:num(l.editorW,0,400,0),editorH:num(l.editorH,0,400,0),angle:num(l.angle,-90,90,0),sheet:Math.max(0,Math.min(20,+l.sheet||0))})):[],sheetSizes:Array.isArray(d.sheetSizes)?d.sheetSizes.slice(0,20).map(x=>['A5','A4','A3'].includes(x)?x:'A3'):[],sheets:[],scaled:false,texture:(d.texture&&typeof d.texture==='object')?Object.fromEntries(Object.entries(d.texture).filter(([k,v])=>['lid','kb','bot','pad'].includes(k)&&(v==='smooth'||v==='rough'))):{},raw:d.raw&&typeof d.raw==='object'?d.raw:null};
    if (Array.isArray(d.art) && d.art.length) {
      const art = [];
      for (const a of d.art.slice(0, 4)) {
        const path = String(a && a.path || ''); if (!/^uploads\/[a-z0-9]{20}\/art\.(jpg|png)$/.test(path)) return json(res, 400, { error: 'Your picture did not upload. Try again' });
        const { blobs } = await list({ prefix: path.slice(0, path.lastIndexOf('/') + 1) }); const blob = blobs.find(x => x.pathname === path); if (!blob) return json(res, 400, { error: 'Your picture did not upload. Try again' });
        const t = a.t && typeof a.t === 'object' ? a.t : {}, clamp = (v, lo, hi, df) => Number.isFinite(+v) ? Math.max(lo, Math.min(hi, +v)) : df;
        art.push({ surface: ['lid', 'kb', 'pad', 'bot'].includes(a.surface) ? a.surface : 'lid', url: blob.url, path, name: str(a.name, 60), w: Math.round(+a.w) || 0, h: Math.round(+a.h) || 0, t: { z: clamp(t.z, .1, 8, 1), x: clamp(t.x, -3, 3, 0), y: clamp(t.y, -3, 3, 0), r: clamp(t.r, -360, 360, 0), fit: t.fit === 'contain' ? 'contain' : 'cover' } });
      }
      design.art = art;
    }
    designs.push(design);
  }
  const design = designs[0] || null, cat=await catalogue(req).catch(()=>null);
  const sizeOf = laptop => { const name=str(laptop,80).toLowerCase(),m=name&&cat&&(cat.find(l=>`${l.brand} ${l.name}`.toLowerCase()===name)||cat.find(l=>`${l.brand} ${l.name.replace(/ \(.+\)$/,'')}`.toLowerCase()===name));return m?(m.scr<=13.5?'S':m.scr<=15.7?'M':'L'):''; };
  const packSize=sizeOf(b.laptop||design?.laptop);if(packSize)for(const p of packs){const k=/^skin~([\w-]+)~[SMLC]$/.exec(p.key);if(k)p.key=`skin~${k[1]}~${packSize}`;}
  for(const d of designs){const actual=sizeOf(d.laptop||d.name);if(actual&&d.skinSize)d.skinSize=actual;}
  const pr = priceOrder({ packs, singles, designs });
  if (pr.bad.length) return json(res, 400, { error: 'Something in your cart is no longer in the shop. Remove it and try again', bad: pr.bad });
  if (pr.short) return json(res, 400, { error: `Single stickers start from GH₵${pr.minSingles} per order. Add GH₵${pr.short} more (${Math.ceil(pr.short / PR.single)} more sticker${Math.ceil(pr.short / PR.single) > 1 ? 's' : ''}), or pick a full pack`, field: 'singles', short: pr.short });
  const id = newId(), dir = `checkouts/${id}-${secret()}`;
  for(let i=0;i<designs.length;i++){const item=designs[i],src=rawDesigns[i]||{},z=item.skinSize||'M',k=item.raw&&item.raw.k||{},raw=item.raw&&item.raw.i?Object.values(item.raw.i).flat():item.layout||[],stickerN=raw.filter(o=>!String(Array.isArray(o)?o[0]:o.c).startsWith('XQV-')).length,hasSurface=['lid','kb','bot'].some(x=>k[x]);item.skinPrice=hasSurface?PR.skin[z]:0;item.padPrice=k.pad?(PR.tp??30):0;const _tx=item.texture||{};const _rough=Object.entries(_tx).some(([kk,v])=>v==='rough'&&kk!=='pad');item.roughPrice=_rough?(PR.rough??15):0;item.bottomPrice=k.bot?(PR.bottom??15):0;item.unitTotal=stickerN*PR.single+item.skinPrice+item.padPrice+item.roughPrice+item.bottomPrice;item.sheets=[];
    for(let page=0;page<(Array.isArray(src.sheets)?src.sheets.length:0)&&page<20;page++){const data=src.sheets[page],buf=img(data,3e6);if(!buf)continue;item.sheets.push(await put(`${dir}/design-${i+1}-sheet-${page+1}.jpg`,buf,{access:'public',addRandomSuffix:false,contentType:'image/jpeg'}).then(x=>x.url));}
    item.sheetSizes=src.sheetSizes||[];
    if(!item.sheets.length){const buf=img(src.sheet,3e6);if(buf)item.sheets.push(await put(`${dir}/design-${i+1}-sheet-1.jpg`,buf,{access:'public',addRandomSuffix:false,contentType:'image/jpeg'}).then(x=>x.url));}
    item.sheet=item.sheets[0]||'';const mock=img(src.mock,1e6);if(mock)item.mock=(await put(`${dir}/design-${i+1}-mock.jpg`,mock,{access:'public',addRandomSuffix:false,contentType:'image/jpeg'})).url;
  }
  const fr = b.free && typeof b.free === 'object' && /^XQV-\d{3}$/.test(b.free.code || '') ? { code: b.free.code, name: str(b.free.name, 40), img: /^https:\/\//.test(b.free.img || '') ? str(b.free.img, 300) : '', onDesign: !!b.free.onDesign } : null;
  let picks = null;   // the singles laid out on the Skin Lab sheet
  if (b.picks && typeof b.picks === 'object') {
    picks = { size:str(b.picks.size,4),n:Math.max(0,+b.picks.n||0),scaled:false,sheetSizes:Array.isArray(b.picks.sheetSizes)?b.picks.sheetSizes.slice(0,20):[],layout:Array.isArray(b.picks.layout)?b.picks.layout.slice(0,300).map(l=>({c:str(l.c,20),x:num(l.x,0,500,0),y:num(l.y,0,500,0),w:num(l.w,0,400,0),h:num(l.h,0,400,0),angle:num(l.angle,-90,90,0),sheet:Math.max(0,Math.min(20,+l.sheet||0))})):[],sheets:[]};
    const sources=Array.isArray(b.picks.sheets)?b.picks.sheets.slice(0,20):b.picks.sheet?[b.picks.sheet]:[];for(let i=0;i<sources.length;i++){const sh=img(sources[i],3e6);if(sh)picks.sheets.push(await put(`${dir}/picks-${i+1}.jpg`,sh,{access:'public',addRandomSuffix:false,contentType:'image/jpeg'}).then(x=>x.url));}picks.sheet=picks.sheets[0]||'';
  }
  const clientTotal = Math.round((+b.total || 0) * 100) / 100, total = pr.total;
  const ck = { id, at: Date.now(), status: 'pending', name, phone, email, loc, note, laptop: str(b.laptop, 80), packs, singles, picks, free: fr, design: designs[0] || null, designs, total,
    ...(clientTotal !== total ? { clientTotal } : {}), skinOnDM: false, attempts: [] };
  if (!(total > 0)) return json(res, 400, { error: 'Nothing to pay in this cart' });
  let pay; try { pay = await startPayment(ck, baseOf(req)); } catch (e) { return json(res, 502, { error: e.message || 'Moolre is not answering, try again' }); }
  await saveCheckout(dir, ck);
  return json(res, 200, { id, total, url: pay.url, track: `${SITE}/o/${id}/` });
}
