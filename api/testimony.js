// /api/testimony : customer testimonials. Submissions arrive "pending"; nothing shows on the shop
// until the owner approves it in /admin (Testimonials tab). Approved ones are served publicly.
// GET  ?a=public  -> approved testimonials (no auth)
// GET  ?a=all     -> every testimonial incl. pending (owner)
// POST {quote,name,role,company,links,...} -> queue a new one (pending)
// POST {a:'approve'|'reject'|'hide'|'show'|'delete', id} -> owner moderation
import { json, limited, rid, saveDoc, loadDoc, loadDocs, role, adminName } from './_lib.js';
import { list, del } from './_blob.js';

const str = (s, n) => String(s ?? '').trim().slice(0, n);
const cleanUrl = u => { const s = str(u, 300); return /^https?:\/\//i.test(s) ? s.replace(/[<>"]/g, '') : ''; };

export default async function handler(req, res) {
  const q = req.query || {};

  // PUBLIC: approved testimonials only
  if (req.method === 'GET' && q.a === 'public') {
    let docs = [];
    try { docs = await loadDocs('testimonials/'); } catch (e) { docs = []; }
    const out = docs
      .filter(d => d && d.status === 'approved' && !d.hidden)
      .sort((a, b) => (b.approvedAt || b.at || 0) - (a.approvedAt || a.at || 0))
      .slice(0, 60)
      .map(d => ({ id: d.id, quote: d.quote, name: d.name, role: d.role || '', company: d.company || '', avatarUrl: d.avatarUrl || '', initials: (d.name || '').slice(0, 2).toUpperCase(), place: d.place || '', when: d.when || '', links: d.links || [] }));
    try { res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=600'); } catch (e) {}
    return json(res, 200, { testimonials: out });
  }

  // OWNER: everything
  if (req.method === 'GET' && q.a === 'all') {
    if (role(req) !== 'owner') return json(res, 401, { error: 'Owner only' });
    let docs = [];
    try { docs = await loadDocs('testimonials/'); } catch (e) {}
    return json(res, 200, { testimonials: docs.sort((a, b) => (b.at || 0) - (a.at || 0)) });
  }

  if (req.method !== 'POST') return json(res, 405, { error: 'POST only' });
  const b = req.body || {};

  // OWNER actions on an existing one
  if (b.a && b.id) {
    const who = role(req); if (who !== 'owner') return json(res, 401, { error: 'Owner only' });
    const doc = await loadDoc('testimonials/' + b.id); if (!doc) return json(res, 404, { error: 'Not found' });
    if (b.a === 'approve') { doc.status = 'approved'; doc.approvedAt = Date.now(); doc.hidden = false; }
    else if (b.a === 'reject') { doc.status = 'rejected'; }
    else if (b.a === 'hide') { doc.hidden = true; }
    else if (b.a === 'show') { doc.hidden = false; }
    else if (b.a === 'delete') { const { blobs } = await list({ prefix: 'testimonials/' + b.id + '/' }); await del(blobs.map(x => x.url)).catch(() => {}); return json(res, 200, { ok: true, deleted: b.id }); }
    else return json(res, 400, { error: 'Unknown action' });
    doc.by = adminName(req) || 'owner'; doc.at2 = Date.now();
    await saveDoc('testimonials/' + b.id, doc);
    return json(res, 200, { ok: true, testimonial: doc });
  }

  // CUSTOMER: queue a new story
  if (limited(req, 'testimony', 5, 60 * 60e3)) return json(res, 429, { error: 'Too many submissions, try again later' });
  const quote = str(b.quote, 900), name = str(b.name, 60);
  if (quote.length < 12) return json(res, 400, { error: 'Tell us a little more (at least 12 characters)', field: 'quote' });
  if (!name) return json(res, 400, { error: 'Add your name', field: 'name' });
  const id = 'TST-' + rid(6);
  const doc = {
    id, at: Date.now(), status: 'pending',
    quote, name,
    role: str(b.role, 60), company: str(b.company, 60), place: str(b.place, 80),
    when: str(b.when, 40),
    links: Array.isArray(b.links) ? b.links.slice(0, 4).map(cleanUrl).filter(Boolean) : [],
    paid: !!b.paid, paymentRef: str(b.paymentRef, 80),
  };
  await saveDoc('testimonials/' + id, doc);
  return json(res, 200, { id, status: 'pending' });
}
