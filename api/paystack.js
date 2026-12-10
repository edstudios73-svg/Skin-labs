// POST /api/moolre (rewritten here; the file keeps its old name): Moolre's payment callback.
// Normally nothing in the message is trusted: confirmPayment asks Moolre's Payment Status API whether the payment really succeeded.
// When Moolre refuses this host's servers (403), the callback itself is used, but only if it comes from one of Moolre's published
// callback addresses AND carries the wallet's callback secret; the amount must still match the order. Orders are made once (write-once lock).
import { json, confirmPayment, fromMoolre, callbackSecretOk, txFromCallback } from './_lib.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'POST only' });
  let b = req.body || {}; if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  const ref = String((b.data && b.data.externalref) || b.externalref || '');
  if (!/^SkinLabs-SL-[2-9A-Z]{5}-/.test(ref)) return json(res, 200, { ok: true });   // other references belong to the wallet's other business: ignored
  try { await confirmPayment(ref); }
  catch (e) {
    if (!e.blocked) { console.error('callback', ref, e.message); return json(res, 500, { error: 'try again' }); }   // Moolre retries
    const ip = req.socket?.remoteAddress || '';
    if (!fromMoolre(ip)) { console.error('callback not from a Moolre address', ip, ref); return json(res, 200, { ok: true }); }
    if (!(await callbackSecretOk(b.data && b.data.secret))) { console.error('callback secret mismatch', ref); return json(res, 200, { ok: true }); }
    await confirmPayment(ref, txFromCallback(b));
  }
  return json(res, 200, { ok: true });
}
