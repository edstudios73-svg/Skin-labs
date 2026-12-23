// /api/capture : the customer's side of a capture link. GET ?id= returns the session (name, size, parts),
// POST {id, part, img} saves one full-frame photo; POST {id, done:true} marks submitted and alerts the admins.
// Photos auto-expire 72 hours after submission; the admins can delete everything sooner.
import { put, del, getPrivate, putPrivate } from './_blob.js';
import { json, limited, saveDoc, loadDoc, pushAll } from './_lib.js';

const str = (v, n) => String(v || '').trim().slice(0, n);

export default async function handler(req, res) {
  const id = String((req.query || {}).id || (req.body || {}).id || '').toUpperCase();
  if (!/^CAP-[A-Z0-9]+$/.test(id)) return json(res, 400, { error: 'Bad capture link' });
  const doc = await loadDoc('capture/' + id).catch(() => null);
  if (!doc || doc.status === 'deleted') return json(res, 404, { error: 'This capture link does not exist' });
  if (req.method === 'GET') {
    return json(res, 200, { id: doc.id, laptop_name: doc.laptop_name, width_cm: doc.width_cm, height_cm: doc.height_cm, required_parts: doc.required_parts, status: doc.status, photo_urls: doc.photo_urls || {} });
  }
  if (req.method !== 'POST') return json(res, 405, { error: 'GET or POST' });
  if (limited(req, 'cap-' + id, 30, 60 * 60e3)) return json(res, 429, { error: 'Too many uploads, wait a minute' });
  const b = req.body || {};
  if (b.done === true) {
    if (doc.status !== 'submitted') {
      doc.status = 'submitted';
      doc.submittedAt = Date.now();
      doc.expires_at = Date.now() + 72 * 3600e3;
      await saveDoc('capture/' + id, doc);
      await pushAll({ title: `📷 Capture photos in · ${doc.laptop_name}`, body: `${Object.keys(doc.photo_urls || {}).length} photo(s) from a capture link`, url: '/admin/#capture', tag: id }).catch(() => {});
    }
    return json(res, 200, { ok: true, status: doc.status, photo_urls: doc.photo_urls || {} });
  }
  const part = String(b.part || '');
  if (!doc.required_parts.includes(part)) return json(res, 400, { error: 'That part is not part of this capture' });
  const m = /^data:image\/(jpeg|png);base64,([A-Za-z0-9+/=]+)$/.exec(String(b.img || ''));
  if (!m) return json(res, 400, { error: 'Send a JPG or PNG photo' });
  const buf = Buffer.from(m[2], 'base64');
  if (buf.length > 8e6) return json(res, 413, { error: 'That photo is too big' });
  const kind = buf[0] === 0xff && buf[1] === 0xd8 ? 'jpg' : 'png';
  const path = `capture/${id}/${part}.${kind}`;
  const { url } = await put(path, buf, { access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: kind === 'jpg' ? 'image/jpeg' : 'image/png' });
  doc.photo_urls ||= {};
  const old = doc.photo_urls[part];
  doc.photo_urls[part] = url;
  await saveDoc('capture/' + id, doc);
  if (old && old !== url) await del(old).catch(() => {});
  return json(res, 200, { ok: true, part, url });
}
