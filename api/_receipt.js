// Xqivo receipts: every paid order gets one receipt document, created exactly once.
// Docs: https://xqivo.com/developers/docs — POST /v1/documents with type "receipt".
// The API key comes from XQIVO_API_KEY (environment secret). Never hard-code it.
// Rules from the docs: only 429 and 5xx are retried (with backoff), an Idempotency-Key is sent so a
// retry can never create a duplicate, and the key is server-side only.

const BASE = 'https://api.xqivo.com';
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
    items.push({ description: d.name || `Custom ${d.size || ''} pack`.trim() || 'Custom laptop design', quantity: Math.max(1, +d.q || 1), unitPrice: +(d.price ?? 0) || 0 });
  }
  if (!items.length) items.push({ description: 'Skin Lab order ' + (order.id || ''), quantity: 1, unitPrice: +(order.total || 0) || 0 });
  return items;
}

async function postReceipt(order, key) {
  const body = {
    type: 'receipt',
    template: 'minimal',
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
  } else {
    order.receiptError = { at: Date.now(), status: r.status, message: (r.error && r.error.message) || 'xqivo error' };
  }
  return r;
}

// Also used by the admin to resend a receipt for an order that failed the first time.
export async function resendReceipt(order) { if (order) delete order.receipt; return sendReceipt(order); }
