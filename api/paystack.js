// POST /api/moolre (rewritten here; the file keeps its old name so the site stays within 12 functions): Moolre's payment callback.
// Nothing in the message is trusted: confirmPayment asks Moolre's Payment Status API whether the payment really succeeded,
// and an order is made or marked paid only once (write-once lock). Duplicates and retries are harmless.
import { json, confirmPayment } from './_lib.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'POST only' });
  let b = req.body || {}; if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  const ref = String((b.data && b.data.externalref) || b.externalref || '');
  if (/^SkinLabs-SL-[2-9A-Z]{5}-/.test(ref)) await confirmPayment(ref).catch(() => null);   // other references belong to the wallet's other business: ignored
  return json(res, 200, { ok: true });
}
