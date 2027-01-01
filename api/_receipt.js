// Xqivo receipts: every paid order gets one receipt document, created exactly once.
// Docs: https://xqivo.com/developers/docs — POST /v1/documents with type "receipt".
// The API key comes from XQIVO_API_KEY (environment secret). Never hard-code it.
// Rules from the docs: only 429 and 5xx are retried (with backoff), an Idempotency-Key is sent so a
// retry can never create a duplicate, and the key is server-side only.

const BASE = 'https://api.xqivo.com';
const cbRound = n => Math.round((+n || 0) * 100) / 100;
const BUSINESS = {
  name: 'Skin Lab · Baiden Creatives',
  email: 'hello@baidencreatives.org',
  phone: '+233508818758',
  address: 'Accra, Ghana',
  website: 'https://shop.baidencreatives.org',
};

const sleep = ms => new Promise(r => setTimeout(r, ms));

// One receipt per order: the order's id is the idempotency key, so a double confirm or a retry
// (on a slow/timeout response) returns the same document instead of making a second one.
export const receiptIdemKey = orderId => 'sklab-receipt-' + String(orderId || '').toLowerCase().slice(0, 90);

function lineItems(order) {
  const items = [];
  for (const p of (order.packs || [])) items.push({ description: p.label || 'Sticker pack', quantity: Math.max(1, +p.q || 1), unitPrice: +(p.price ?? p.unit ?? 0) || 0 });
  const singles = (order.singles || []);
  if (singles.length) {
    const qty = singles.reduce((a, x) => a + Math.max(1, +x.q || 1), 0);
    items.push({ description: `Single stickers (${singles.length} designs)`, quantity: qty, unitPrice: +(order.singlePrice ?? 3) || 3 });
  }
  for (const d of (order.designs || (order.design ? [order.design] : []))) {
    const q = Math.max(1, +d.q || 1);
    const unit = d.price ?? d.unitTotal ?? d.skinPrice ?? d.unit ?? 0;
    let desc = d.name || (d.line ? String(d.line) : '');
    if (!desc) desc = (d.skins && d.skins.length) ? d.skins.join(' + ') : '';
    if (!desc) desc = d.size ? `Custom ${d.size} pack` : 'Custom laptop design';
    items.push({ description: desc, quantity: q, unitPrice: +(unit) || 0 });
  }
  if (!items.length) items.push({ description: 'Skin Lab order ' + (order.id || ''), quantity: 1, unitPrice: +(order.total || 0) || 0 });
  return items;
}

async function postReceipt(order, key) {
  const body = {
    type: 'receipt',
    template: 'custom',
    client: {
      name: order.name || 'Customer',
      company: '',
      email: order.email || '',
      phone: order.phone ? String(order.phone) : '',
      address: order.address || order.location || '',
    },
    business: BUSINESS,
    items: lineItems(order),
    details: {
      currency: 'GHS',
      customLayout: 'split',
      accentColor: '#FFD21F',
      notes: `Order ${order.id || ''} · paid with ${order.paid && order.paid.channel === 'mobile_money' ? 'Mobile Money' : (order.paid && order.paid.channel) || 'MoMo'} on ${new Date((order.paid && order.paid.at) || Date.now()).toLocaleDateString('en-GB')}. Thank you for shopping with Skin Lab.`,
      paymentMethod: 'Mobile Money',
    },
    include_share_link: true,
  };
  const headers = { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json', 'Idempotency-Key': receiptIdemKey(order.id) };
  let lastErr = null;
  for (let attempt = 0; attempt < 3; attempt++) {          // retry only 429 / 5xx, with backoff
    let res, json;
    try {
      res = await fetch(BASE + '/v1/documents', { method: 'POST', headers, body: JSON.stringify(body), signal: AbortSignal.timeout(15000) });
    } catch (e) { lastErr = e; await sleep(600 * Math.pow(2, attempt)); continue; }   // network/timeout: retry
    if (res.status === 429 || res.status >= 500) { lastErr = new Error('xqivo ' + res.status); await sleep(800 * Math.pow(2, attempt)); continue; }
    try { json = await res.json(); } catch (e) { json = null; }
    if (!res.ok) return { ok: false, status: res.status, error: (json && json.error) || { message: 'xqivo ' + res.status } };
    return { ok: true, doc: (json && json.data) || json };
  }
  return { ok: false, status: 0, error: { message: (lastErr && lastErr.message) || 'xqivo unreachable' } };
}

// E.164 for Ghana numbers as the shop stores them (0XXXXXXXXX).
export function toE164(phone) {
  const p = String(phone || '').replace(/[^0-9+]/g, '');
  if (!p) return '';
  if (p.startsWith('+')) return p;
  if (p.startsWith('233')) return '+' + p;
  if (p.startsWith('0')) return '+233' + p.slice(1);
  return '+' + p;
}

// POST /v1/messages: text the customer a link (1 credit per ~160 chars, refunded on carrier failure).
// Same retry rules as every other Xqivo call: only 429/5xx, with backoff.
async function postSms(phone, message, documentId, key, opts) {
  const o = opts || {};
  const headers = { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json', 'Idempotency-Key': 'sklab-sms-' + (phone || o.clientId || 'x') + '-' + Date.now() };
  const body = { message: String(message).slice(0, 640) };
  if (phone) body.phone = phone;
  if (o.clientId) body.clientId = o.clientId;
  if (documentId) body.documentId = documentId;
  else if (o.includePaymentLink) body.includePaymentLink = true;
  if (o.sender) body.sender = o.sender;
  let lastErr = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    let res, json;
    try {
      res = await fetch(BASE + '/v1/messages', { method: 'POST', headers, body: JSON.stringify(body), signal: AbortSignal.timeout(15000) });
    } catch (e) { lastErr = e; await sleep(600 * Math.pow(2, attempt)); continue; }
    if (res.status === 429 || res.status >= 500) { lastErr = new Error('xqivo sms ' + res.status); await sleep(800 * Math.pow(2, attempt)); continue; }
    try { json = await res.json(); } catch (e) { json = null; }
    if (!res.ok) return { ok: false, status: res.status, error: (json && json.error) || { message: 'xqivo ' + res.status } };
    return { ok: true, data: (json && json.data) || json };
  }
  return { ok: false, status: 0, error: { message: (lastErr && lastErr.message) || 'xqivo sms unreachable' } };
}

// DM any customer about their order (the dashboard's "message this client" over the API).
// Uses their phone; attaches the order's receipt link when we have one, else includePaymentLink.
export async function dmClient(order, message, opts) {
  const key = process.env.XQIVO_API_KEY || '';
  if (!key) return { ok: false, skipped: 'XQIVO_API_KEY not set' };
  const text = String(message || '').trim().slice(0, 640);
  if (!text) return { ok: false, error: { message: 'Message is empty' } };
  const o = opts || {};
  const to = toE164(o.phone || (order && order.phone) || '');
  const receipt = order && order.receipt;
  if (receipt && receipt.id) return postSms(to, text, receipt.id, key);
  if (!to) return { ok: false, skipped: 'no phone' };
  return postSms(to, text, null, key, { includePaymentLink: !!(order && order.paid) });
}

// Texts the receipt to the customer. Never throws: SMS failing (no credits, bad number) must never
// break payment processing; the receipt itself is already stored on the order.
export async function textReceipt(order, receipt) {
  const key = process.env.XQIVO_API_KEY || '';
  if (!key || !order || !receipt) return { ok: false, skipped: 'not configured' };
  const to = toE164(order.phone || (order.client && order.client.phone));
  if (!to || to.length < 9) return { ok: false, skipped: 'no phone' };
  const link = receipt.shareLink || '';
  const msg = 'Skin Lab: thank you for your order ' + (order.id || '') + '. Your receipt' + (receipt.number ? ' ' + receipt.number : '') + (link ? ': ' + link : ' is on your order page.') + ' Questions? WhatsApp 0508818758';
  const r = await postSms(to, msg, receipt.id, key);
  order.receiptSms = r.ok
    ? { ok: true, to, parts: r.data && r.data.parts, creditsUsed: r.data && r.data.creditsUsed, balance: r.data && r.data.balanceRemaining, at: Date.now() }
    : { ok: false, to, status: r.status, message: (r.error && r.error.message) || 'sms failed', at: Date.now() };
  return r;
}

// Called after an order is first marked paid. Safe to call repeatedly: the order keeps the receipt id,
// and an order that already has one is never sent again.
export async function sendReceipt(order) {
  const key = process.env.XQIVO_API_KEY || '';
  if (!key) return { ok: false, skipped: 'no XQIVO_API_KEY' };
  if (!order || !order.id) return { ok: false, skipped: 'no order' };
  if (order.receipt && order.receipt.id) return { ok: true, doc: order.receipt, cached: true };   // already issued
  const r = await postReceipt(order, key);
  if (r.ok && r.doc) {
    order.receipt = { id: r.doc.id, number: r.doc.number, shareLink: r.doc.shareLink || '', at: Date.now() };
    try { await textReceipt(order, order.receipt); } catch (e) { console.error('receipt sms', e && e.message); }
    try {
      const { saveDoc } = await import('./_lib.js');
      await saveDoc('receipts/' + 'RCP-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 6).toUpperCase(), {
        at: Date.now(), order: order.id, phone: order.phone || '', name: order.name || '', amount: +order.total || 0,
        items: lineItems(order).map(i => i.quantity + 'x ' + i.description).join(', '), ok: true,
        number: r.doc.number || '', shareLink: r.doc.shareLink || '', auto: true,
      });
    } catch (e) {}
  } else {
    order.receiptError = { at: Date.now(), status: r.status, message: (r.error && r.error.message) || 'xqivo error' };
  }
  return r;
}

// A receipt for a sale made outside the website: the admin picks items (each with a price) and the
// amount is the sum. items = [{description, quantity, unitPrice}]. Saved under receipts/ like every other receipt.
export async function customReceipt({ phone, name, items, method, id, note }) {
  const key = process.env.XQIVO_API_KEY || '';
  if (!key) return { ok: false, skipped: 'no XQIVO_API_KEY' };
  phone = String(phone || '').trim();
  const list = (Array.isArray(items) ? items : []).filter(i => i && i.description).slice(0, 20)
    .map(i => ({ description: String(i.description).slice(0, 120), quantity: Math.max(1, +i.quantity || 1), unitPrice: Math.max(0, +i.unitPrice || 0) }));
  const amount = cbRound(list.reduce((a, i) => a + i.quantity * i.unitPrice, 0));
  if (!phone || !list.length || !(amount > 0)) return { ok: false, error: { message: 'phone, at least one item and an amount are needed' } };
  const body = {
    type: 'receipt',
    template: 'custom',
    client: { name: String(name || 'Customer').slice(0, 60), company: '', email: '', phone, address: '' },
    business: BUSINESS,
    items: list,
    details: { currency: 'GHS', customLayout: 'split', accentColor: '#FFD21F', notes: 'Sale recorded by Skin Lab admin' + (method ? ' · paid with ' + method : '') + (note ? ' · ' + String(note).slice(0, 120) : ''), paymentMethod: method || 'Mobile Money' },
    include_share_link: true,
  };
  const headers = { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json', 'Idempotency-Key': 'sklab-custom-' + (id ? String(id).toLowerCase() : 'sale-' + Date.now().toString(36)) };
  let lastErr = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    let res, json;
    try { res = await fetch(BASE + '/v1/documents', { method: 'POST', headers, body: JSON.stringify(body), signal: AbortSignal.timeout(15000) }); }
    catch (e) { lastErr = e; await sleep(600 * Math.pow(2, attempt)); continue; }
    if (res.status === 429 || res.status >= 500) { lastErr = new Error('xqivo ' + res.status); await sleep(800 * Math.pow(2, attempt)); continue; }
    try { json = await res.json(); } catch (e) { json = null; }
    if (!res.ok) return { ok: false, status: res.status, error: (json && json.error) || { message: 'xqivo ' + res.status } };
    const doc = (json && json.data) || json;
    const rec = { id: 'RCP-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 6).toUpperCase(), at: Date.now(), phone, name: name || '', amount, method: method || '', ok: true, number: doc.number || '', shareLink: doc.shareLink || '', xqivoId: doc.id || '', items: list.map(i => i.quantity + 'x ' + i.description).join(', ') };
    try { const { saveDoc } = await import('./_lib.js'); await saveDoc('receipts/' + rec.id, rec); } catch (e) {}
    if (doc.shareLink || doc.id) {
      const msg = 'Skin Lab: thank you for your purchase' + (name ? ', ' + name : '') + '. Your receipt' + (rec.number ? ' ' + rec.number : '') + (rec.shareLink ? ': ' + rec.shareLink : '') + ' Amount: GH₵' + amount.toFixed(2) + '.';
      try { await postSms(toE164(phone), msg, doc.id, key); } catch (e) {}
    }
    return { ok: true, doc, rec };
  }
  return { ok: false, status: 0, error: { message: (lastErr && lastErr.message) || 'xqivo unreachable' } };
}

// Also used by the admin to resend a receipt for an order that failed the first time.
export async function resendReceipt(order) { if (order) delete order.receipt; return sendReceipt(order); }
