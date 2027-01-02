// GET /api/pay : are online payments on?   POST /api/pay {id} : start (or resume) the Moolre payment for an order.
// The amount is the order's server-priced total. A payment started in the last 10 minutes is reused, so a double tap never makes two.
import { json, findOrder, saveOrder, findCheckout, saveCheckout, startPayment, baseOf, payOn, limited, refId, esc } from './_lib.js';

export default async function handler(req, res) {
  if (req.method === 'GET' && req.query && req.query.go) return goPage(req, res);
  if (req.method === 'GET') return json(res, 200, { enabled: payOn() });
  if (req.method !== 'POST') return json(res, 405, { error: 'GET or POST' });
  if (!payOn()) return json(res, 503, { error: 'Online payment is not switched on yet' });
  if (limited(req, 'pay', 40, 10 * 60e3)) return json(res, 429, { error: 'Too many tries. Wait a minute, then try again' });
  const id = String((req.body || {}).id || '').toUpperCase(), f = await findOrder(id);
  if (!f) {   // a checkout that was not paid yet: try again (it becomes an order only once Moolre confirms)
    const c = await findCheckout(id); if (!c) return json(res, 404, { error: 'No such order' });
    if (c.ck.status === 'paid') return json(res, 200, { paid: true });
    try { const p = await startPayment(c.ck, baseOf(req)); await saveCheckout(c.dir, c.ck); return json(res, 200, p); }
    catch (e) { return json(res, 502, { error: e.message || 'the payment provider is not answering, try again' }); }
  }
  const o = f.order;
  if (o.paid) return json(res, 200, { paid: true });
  if (['cancelled', 'refunded', 'refund-review'].includes(o.status)) return json(res, 400, { error: 'This order is closed. Chat with us if you still want it' });
  if (!(o.total > 0)) return json(res, 400, { error: 'Nothing to pay on this order' });
  try { const p = await startPayment(o, baseOf(req)); await saveOrder(f.dir, o); return json(res, 200, p); }
  catch (e) { return json(res, 502, { error: e.message || 'the payment provider is not answering, try again' }); }
}

// GET /api/pay/?go=<ref>: Moolre refuses this host's servers, so the customer's phone asks Moolre for the payment link itself
// (with the shop's public key, which is meant for this) and goes straight to it. The amount and reference come from the server.
async function goPage(req, res) {
  const ref = String(req.query.go || ''), id = refId(ref);
  const send = (code, html) => { res.statusCode = code; res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.setHeader('Cache-Control', 'no-store'); res.setHeader('Referrer-Policy', 'no-referrer'); res.end(html); };
  const page = (body, script = '') => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Opening Moolre · Skin Lab</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b0b0b;color:#fff;font:16px/1.5 system-ui,sans-serif;text-align:center}main{padding:24px;max-width:420px}.s{width:38px;height:38px;border:4px solid #333;border-top-color:#ffd21f;border-radius:50%;margin:0 auto 18px;animation:r 1s linear infinite}@keyframes r{to{transform:rotate(1turn)}}a,button{color:#111;background:#ffd21f;border:0;padding:12px 18px;font-weight:700;border-radius:4px;text-decoration:none;display:inline-block;margin-top:14px;font-size:16px}p{color:#bbb}</style></head><body><main>${body}</main>${script}</body></html>`;
  if (!id || !payOn()) return send(404, page('<h2>Payment link not found</h2><a href="/">Back to the shop</a>'));
  const f = await findOrder(id), c = f ? null : await findCheckout(id), rec = f ? f.order : c && c.ck;
  if (!rec) return send(404, page('<h2>Order not found</h2><a href="/">Back to the shop</a>'));
  if (rec.paid || rec.status === 'paid') return send(200, page(`<h2>Already paid</h2><a href="/o/${esc(id)}/">See your order</a>`));
  const att = (rec.attempts || []).find(a => a.ref === ref && a.browser && a.body);
  if (!att || Date.now() - att.at > 55 * 60e3) return send(410, page(`<h2>This payment link expired</h2><p>Start the payment again from your order.</p><a href="/o/${esc(id)}/">Open order ${esc(id)}</a>`));
  const cfg = { user: process.env.MOOLRE_USER || '', pub: process.env.MOOLRE_PUBKEY || '', body: att.body, back: `/o/${id}/` };
  const script = `<script>(async()=>{const c=${JSON.stringify(cfg).replace(/</g, '\\u003c')};const m=document.getElementById('m');
try{const r=await fetch('https://api.moolre.com/embed/link',{method:'POST',headers:{'Content-Type':'application/json','X-API-USER':c.user,'X-API-PUBKEY':c.pub},body:JSON.stringify(c.body)});
const j=await r.json().catch(()=>({}));const u=j&&j.data&&j.data.authorization_url;if(u){location.replace(u);return}
throw new Error((Array.isArray(j.message)?j.message.join(' '):j.message)||'Moolre did not answer')}
catch(e){m.innerHTML='<h2>Could not open Moolre</h2><p>'+String(e.message||e).replace(/[<>&]/g,'')+'</p><button onclick="location.reload()">Try again</button><br><a href="'+c.back+'" style="background:#222;color:#fff">Back to my order</a>'}})()</script>`;
  return send(200, page(`<div id="m"><div class="s"></div><h2>Opening Moolre…</h2><p>Order ${esc(id)} · GH₵${esc(String(att.amount))}</p></div>`, script));
}
