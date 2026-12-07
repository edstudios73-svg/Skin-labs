// Printer payouts: when an order is paid, the printer's cost for it (from the owner's price calculator, api/_quote.js)
// is sent to the printer's Mobile Money through Moolre transfers. Reference = the order number; the rest stays with the shop.
// Money safety: off until the owner turns it on; only orders paid after that are paid automatically; every order is paid at
// most once (a write-once lock here, and Moolre never pays the same externalref twice).
import { createHash } from 'crypto';
import { put } from './_blob.js';
import { saveDoc, loadDoc, loadDocs, findOrder, saveOrder, moolre, payOn } from './_lib.js';
import { settings as priceSettings, cost } from './_quote.js';

const DIR = () => 'settings/payout-' + createHash('sha256').update('payout:' + (process.env.SUPABASE_SERVICE_ROLE_KEY || '')).digest('hex').slice(0, 20);
export const NETWORKS = { MTN: 'MTN', VOD: 'Telecel (Vodafone)', ATL: 'AirtelTigo (AT)' };
const CHANNEL = { MTN: 'MTN', VOD: 'TELECEL', ATL: 'AT' };
// Ghana Mobile Money network from the number (for refunds to the paying number)
export const netOf = n => /^0(24|25|53|54|55|59)/.test(n) ? 'MTN' : /^0(20|50)/.test(n) ? 'VOD' : /^0(26|27|56|57)/.test(n) ? 'ATL' : 'MTN';
const msg = j => (Array.isArray(j.message) ? j.message.join(' ') : j.message) || j.code || 'Moolre error';
// Send Mobile Money from the Moolre wallet. Moolre never pays the same externalref twice (a repeat returns the original).
export async function sendMoMo({ to, amount, ref, reason, network }) {
  const j = await moolre('/open/transact/transfer', { type: 1, channel: CHANNEL[network || netOf(to)] || 'MTN', currency: 'GHS', amount: (+amount).toFixed(2), receiver: to,
    externalref: ref, reference: String(reason).slice(0, 100), sendername: 'Skin Labs' }, true), d = j.data || {};
  const final = j.status == 1 && /^(TR08|OBGH01|OTGH01|OM03)$/.test(j.code), tx = +d.txstatus;
  const status = final || tx === 1 ? 'success' : (j.status == 0 && tx !== 0) || tx === 2 ? (/balance|insufficient|fund/i.test(msg(j)) ? 'waiting' : 'failed') : 'pending';
  return { status, id: d.transactionid || '', receivername: d.receivername || '', msg: status === 'success' || status === 'pending' ? '' : msg(j), code: j.code };
}
export async function payoutSettings() { return (await loadDoc(DIR()).catch(() => null)) || { enabled: false }; }
const SKIN = { S: [31, 22], M: [36, 25], L: [40, 27], C: [40, 27] }, SHEET = { A5: [14.8, 21], A4: [21, 29.7], A3: [29.7, 42], XL: [21, 29.7] };

// What the printer charges for one paid order, line by line, with the owner's calculator
export async function printerCost(o) {
  const s = await priceSettings(), lines = [], add = (label, w, h, q = 1, kind = 'sticker') => { const c = cost(s, w, h, q, kind); lines.push({ label, cost: c.cost, sheet: c.sheet }); };
  for (const p of o.packs || []) { const k = String(p.key || ''), q = Math.max(1, +p.q || 1); let m;
    for (let i = 0; i < q; i++) {
      if ((m = /^skin~[\w-]+~([SMLC])$/.exec(k))) add(`${p.label || 'Laptop skin'} (${m[1]})`, ...SKIN[m[1]]);
      else if (/^kb~/.test(k)) add(p.label || 'Keyboard skin', 34, 23);
      else if (/^(tp|ms)~/.test(k)) add(p.label || 'Trackpad skin', 12, 8);
      else if (/^dc~/.test(k)) add(p.label || 'Laptop Art', 20, 20, 1, 'decal');
      else if(p.sheetSizes&&p.sheetSizes.length){for(const [i,size]of p.sheetSizes.entries())add(`${p.label||'Sticker pack'} · sheet ${i+1} (${size})`,...SHEET[size]);}
      else { const size = /~5$/.test(k) ? 'A5' : SHEET[p.size] ? p.size : 'A4'; add(`${p.label || 'Sticker pack'} (${size})`, ...SHEET[size]); } } }
  const singles = (o.singles || []).filter(x => !/^XQV-/.test(x.code)).reduce((a, x) => a + (+x.q || 1), 0);
  if (singles) { const pages=o.picks&&Array.isArray(o.picks.sheetSizes)?o.picks.sheetSizes.filter(x=>SHEET[x]):[];if(pages.length)pages.forEach((size,i)=>add(`${singles} single stickers · sheet ${i+1} (${size})`,...SHEET[size]));else{const size=o.picks&&SHEET[o.picks.size]?o.picks.size:null;if(size)add(`${singles} single stickers on one ${size} sheet`,...SHEET[size]);else add(`${singles} single stickers`,5.5,5.5,singles);} }
  for (const d of (o.designs || (o.design ? [o.design] : []))) {
    const copies=Math.max(1,Math.min(99,+d.q||1));
    if (d.n) for(let copy=0;copy<copies;copy++)add(`${d.packName || 'Custom pack'} (${d.size || 'A4'} sheet)`, ...(SHEET[d.size] || SHEET.A4));
    const k=(d.raw&&d.raw.k)||{},z=SKIN[d.skinSize]?d.skinSize:'M';
    for(let copy=0;copy<copies;copy++){if(k.lid||(!d.raw&&(d.skins||[]).length))add(`Lid skin (${z})`,...SKIN[z]);if(k.kb)add('Keyboard skin',34,23);if(k.bot)add(`Bottom skin (${z})`,...SKIN[z]);if(k.pad)add('Trackpad skin',12,8);}
  }
  const total = Math.round(lines.reduce((a, l) => a + l.cost, 0) * 100) / 100;
  return { total, lines };
}

async function recipient(set) {   // the printer's Mobile Money number, checked with Moolre (it returns the registered name)
  if (set.recipient && set.recipientFor === `${set.network}:${set.number}`) return set.recipient;
  const j = await moolre('/open/transact/validate', { type: 1, receiver: set.number, channel: CHANNEL[set.network] || 'MTN', currency: 'GHS' }, true);
  if (j.status != 1 || !j.data) throw new Error('Moolre could not find that Mobile Money number: ' + msg(j));
  set.recipient = `${set.network}:${set.number}`; set.recipientFor = set.recipient; set.verifiedName = String(j.data); set.verifiedFor = set.recipient; await saveDoc(DIR(), set); return set.recipient;
}
export async function savePayoutSettings(b, by) {
  const cur = await payoutSettings(), number = String(b.number || '').replace(/\D/g, '').replace(/^233/, '0');
  if (b.enabled && !(cur.recipient || (b.name && NETWORKS[b.network] && /^0\d{9}$/.test(number)))) throw new Error('Enter the printer’s name, network and a 10-digit Mobile Money number first');
  const set = { ...cur, name: String(b.name ?? cur.name ?? '').slice(0, 60).trim(), network: NETWORKS[b.network] ? b.network : cur.network, number: number || cur.number || '',
    enabled: !!b.enabled, by, at: Date.now() };
  if (set.enabled && !cur.enabled) set.enabledAt = Date.now();   // only orders paid from now on are paid automatically
  if (set.name && set.network && set.number) await recipient(set);   // checks the number with Moolre straight away
  // (the registered name comes from recipient() above)
  await saveDoc(DIR(), set); return set;
}

const ref = id => `SkinLabs-${id}-PRINT`;   // the order number, readable in the Moolre statement
// Pay the printer for one order. auto: only if switched on and the order was paid after that. Never twice.
export async function payOrder(id, { manual = false, by = 'System' } = {}) {
  if (!payOn()) return { skipped: 'Payments are off' };
  const set = await payoutSettings(); if (!set.enabled && !manual) return { skipped: 'Printer payouts are off' };
  if (!set.recipient) return { skipped: 'No printer Mobile Money details yet' };
  const f = await findOrder(id); if (!f || !f.order.paid || !f.order.paid.verifiedAt) return { skipped: 'Not a verified paid order' };
  const o = f.order; if (['refunded', 'cancelled', 'refund-review'].includes(o.status)) return { skipped: 'Order refunded or cancelled' };
  if (!manual && (!set.enabledAt || o.paid.at < set.enabledAt)) return { skipped: 'Paid before printer payouts were switched on' };
  if (o.payout && ['sent', 'success', 'pending', 'processing'].includes(o.payout.status)) return { skipped: 'Already paid', payout: o.payout };
  const pc = await printerCost(o); if (!(pc.total > 0)) return { skipped: 'Nothing for the printer in this order' };
  if (pc.total > o.paid.amount) return { skipped: `Printer cost GH₵${pc.total} is more than the payment GH₵${o.paid.amount}: check the price calculator` };
  // one payout per order, however many times this runs (webhook, browser return, retries)
  try { await put(`locks/payout-${id}.json`, JSON.stringify({ at: Date.now(), by }), { access: 'public', addRandomSuffix: false, allowOverwrite: false, contentType: 'application/json' }); }
  catch (e) { if (!(o.payout && ['waiting', 'failed', 'needs-otp', 'reversed'].includes(o.payout.status))) return { skipped: 'A payout for this order is already in progress' }; }
  // a failed transfer is sent again with a new reference; anything else keeps its reference (Moolre then returns the original, never pays twice)
  const n = o.payout && o.payout.status === 'failed' ? (o.payout.tries || 1) + 1 : (o.payout && o.payout.tries) || 1, reference = n > 1 ? `${ref(id)}-R${n}` : ref(id);
  let r; try { r = await sendMoMo({ to: set.number, amount: pc.total, ref: reference, reason: `Skin Labs ${id} printing · ${pc.lines.map(l => l.label).join(', ')}`.slice(0, 100), network: set.network }); } catch (e) { r = { status: 'pending', msg: e.message, id: '' }; }
  const st = r.status, td = { transfer_code: r.id };
  o.payout = { amount: pc.total, lines: pc.lines, ref: reference, tries: n, to: `${set.name} · ${NETWORKS[set.network] || set.network} ${set.number.slice(0, 3)}****${set.number.slice(-3)}`, status: st,
    code: td.transfer_code || '', msg: String(r.msg || '').slice(0, 200) + (/whitelist|IP/i.test(r.msg || '') ? ' (add the server IP in Moolre: API Services → Security → Whitelist IP for Disbursement)' : ''), at: Date.now(), by, profit: Math.round((o.paid.amount - pc.total - (o.paid.fees || 0)) * 100) / 100 };
  (o.history ||= []).push({ s: 'printer-payout', at: Date.now(), by, note: `GH₵${pc.total} to printer: ${st}${o.payout.msg ? ' · ' + o.payout.msg : ''}` });
  await saveOrder(f.dir, o); await saveDoc(`payouts/${id}`, { id, ...o.payout, orderAt: o.paid.at, total: o.paid.amount });
  return { payout: o.payout };
}
// The final word on a payout that was still pending: ask Moolre's Transfer Status
export async function checkPending(limit = 5) {
  for (const p of (await loadDocs('payouts/')).filter(p => p.status === 'pending').slice(0, limit)) {
    const j = await moolre('/open/transact/status', { type: 1, idtype: 1, id: p.ref }, true).catch(() => null); const tx = j && j.data ? +j.data.txstatus : -1; if (tx !== 1 && tx !== 2) continue;
    const f = await findOrder(p.id); if (!f || !f.order.payout) continue; const o = f.order, st = tx === 1 ? 'success' : 'failed';
    o.payout = { ...o.payout, status: st, doneAt: Date.now(), msg: st === 'success' ? '' : msg(j) }; o.history.push({ s: 'printer-payout', at: Date.now(), by: 'Moolre', note: `Printer payout ${st}` });
    await saveOrder(f.dir, o); await saveDoc(`payouts/${p.id}`, { ...p, ...o.payout }); }
}
// Retry payouts that waited for money in the Moolre wallet (called when new payments arrive and from the admin)
export async function retryWaiting(limit = 5) { const ps = (await loadDocs('payouts/')).filter(p => p.status === 'waiting').slice(0, limit); for (const p of ps) await payOrder(p.id, { manual: true, by: 'System (retry)' }).catch(() => null); return ps.length; }
export const listPayouts = () => loadDocs('payouts/');
