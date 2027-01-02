// POST /api/paystack : Paystack's webhook.
// The signature header is HMAC-SHA512(raw body, PAYSTACK_SECRET). Nothing in the body is trusted:
// on charge.success we still ask Paystack's Verify API (confirmPayment -> verifyTxPs) before marking an order paid.
// Set the webhook URL in the Paystack dashboard to https://shop.baidencreatives.org/api/paystack/
import { json, confirmPayment, paystackWebhookOk, refId } from './_lib.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'POST only' });
  let raw = req.body;
  if (typeof raw === 'string') { try { raw = JSON.parse(raw); } catch (e) { raw = null; } }
  const b = raw && typeof raw === 'object' ? raw : {};
  const event = String(b.event || '');
  const ref = String((b.data && b.data.reference) || '');
  // verify the signature against the exact bytes we received
  const sig = String(req.headers['x-paystack-signature'] || '');
  if (!(await paystackWebhookOk(typeof req.rawBody === 'string' ? req.rawBody : JSON.stringify(b), sig))) {
    console.error('paystack webhook: bad signature', ref);
    return json(res, 401, { error: 'bad signature' });
  }
  if (event !== 'charge.success') return json(res, 200, { ok: true, ignored: event });
  if (!/^SkinLabs-SL-[2-9A-Z]{5}-/.test(ref)) return json(res, 200, { ok: true });   // not our reference
  try { await confirmPayment(ref); } catch (e) { console.error('paystack callback', ref, e && e.message); return json(res, 500, { error: 'try again' }); }
  return json(res, 200, { ok: true });
}
