// /api/admin : everything the Skin Lab team does in /admin and /printer. Three logins (see role() in _lib.js):
// owner = everything, payments = everything but deleting orders and the sticker catalog, printer = the print queue only.
// GET  ?a=orders | payments[&all=1] | tickets | reviews
// POST {a: status | note | delete | sync | refund | push-test | ticket | review, ...}
// Every change is written into the record's history with who made it and when.
import { settings, saveSettings, price, cost } from './_quote.js';
import PR from './_prices.js';
import { json, role, limited, forPrinter, adminName, findOrder, saveOrder, STATUSES, FLOW, payOn, moolre, refId, confirmPayment, pushAll, allOrders, loadDocs, loadDoc, saveDoc, SITE } from './_lib.js';
import { put, list, del, delPrivate, putPrivate } from './_blob.js';
import { sendReceipt, resendReceipt, dmClient, customReceipt } from './_receipt.js';

const SL = /^SkinLabs-SL-[2-9A-Z]{5}-[\w-]{1,110}$/;   // a Skin Labs Moolre reference
const str = (s, n) => String(s ?? '').trim().slice(0, n);
export default async function handler(req, res) {
  const who = role(req); if (!who) return (limited(req, 'login-fail', 8, 15 * 60e3) ? json(res, 429, { error: 'Too many wrong passwords. Wait 15 minutes and try again' }) : json(res, 401, { error: 'Wrong password' }));   // easy passwords: lock a phone out after 8 wrong tries in 15 min
  const by = adminName(req), q = req.query || {}, b0 = req.body || {};
  if (q.a === 'me') return json(res, 200, { role: who, name: by });
  if (who === 'printer') return printer(req, res, by, q, b0);
  if (req.method === 'GET') {
    if (q.a === 'pricing') {   // owner only: the printer's costs and our markup
      if (who !== 'owner') return json(res, 403, { error: 'Only the owner sees costs' });
      const s = await settings(), shop = [['Sticker sheet A5', PR.packs && Object.values(PR.packs)[0] ? Object.values(PR.packs)[0][1] : 30, 14.8, 21], ['Sticker sheet A4', Object.values(PR.packs || {})[0] ? Object.values(PR.packs)[0][0] : 60, 21, 29.7],
        ['Laptop skin S (to 13.3")', PR.skin.S, 31, 22], ['Laptop skin M (14-15.6")', PR.skin.M, 36, 25], ['Laptop skin L (16-17.3")', PR.skin.L, 40, 27], ['Keyboard skin', PR.kb, 34, 23], ['Trackpad skin', PR.tp ?? 30, 12, 8], ['Laptop Art (cut-out)', PR.decal, 20, 20, 'decal'],
        [`${Math.ceil((PR.minSingles || 25) / PR.single)} single stickers (minimum order)`, Math.ceil((PR.minSingles || 25) / PR.single) * PR.single, 5.5, 5.5, 'sticker', Math.ceil((PR.minSingles || 25) / PR.single)]]
        .map(([name, sell, w, h, kind = 'sticker', n = 1]) => { const c = cost(s, w, h, n, kind); return { name, sell, w, h, n, sheet: c.sheet, cost: c.cost, calc: c.calc, profit: Math.round((sell - c.cost - s.extra) * 100) / 100, margin: Math.round((1 - (c.cost + s.extra) / sell) * 100), x: Math.round(sell / (c.cost + s.extra) * 10) / 10 }; });
      return json(res, 200, { settings: s, shop, example: q.w ? price(s, q.w, q.h, q.q, q.kind) : null });
    }
    if (q.a === 'orders') return json(res, 200, { orders: await allOrders(), push: !!process.env.VAPID_PUBLIC, pay: payOn() });
    if (q.a === 'tickets') return json(res, 200, { tickets: await loadDocs('support/') });
    if (q.a === 'reviews') return json(res, 200, { reviews: await loadDocs('reviews/') });
    if (q.a === 'messages') return json(res, 200, { messages: (await loadDocs('messages/')).sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 200) });
    if (q.a === 'receipts') {
      const receipts = (await loadDocs('receipts/')).sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 200);
      const orders = (await allOrders()).filter(o => o.paid).slice(0, 120).map(o => ({ id: o.id, name: o.name, phone: o.phone, total: o.total }));
      return json(res, 200, { receipts, orders });
    }
    if (q.a === 'cashbox') {
      if (who !== 'owner') return json(res, 403, { error: 'Only the owners see the cash box' });
      const calc = await cashboxCalc();
      const sup = await supplierSheet();
      return json(res, 200, { ...calc, supplier: sup });
    }
    if (q.a === 'capture') {
      const sessions = (await loadDocs('capture/')).sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 100)
        .map(c => ({ ...c, link: (SITE || '') + '/capture/#' + c.id }));
      return json(res, 200, { sessions });
    }
    if (q.a === 'payments') {
      if (!payOn()) return json(res, 200, { enabled: false, payments: [] });
      const all = q.all === '1', out = [];
      try {   // the Moolre wallet statement (shared with another business: only SkinLabs- references unless all=1)
        const from = new Date(Date.now() - 120 * 864e5).toISOString().slice(0, 10), j = await moolre('/open/account/status', { type: 2, from, limit: '1000' }, true);
        if (j.status != 1 && !/ST0[78]/.test(j.code || '')) throw new Error((Array.isArray(j.message) ? j.message.join(' ') : j.message) || 'Moolre error');
        for (const t of ((j.data || {}).transactions || [])) { const r = String(t.externalref || '');
          if (!all && !/^SkinLabs-/.test(r)) continue;
          out.push({ ref: r, order: refId(r), amount: +t.amount || 0, fees: Math.max(0, Math.round(((+t.amount || 0) - (+t.value || +t.amount || 0)) * 100) / 100), currency: 'GHS',
            status: t.txstatus == 1 ? 'success' : t.txstatus == 2 ? 'failed' : 'pending', channel: t.txtype == 1 ? 'mobile_money' : 'transfer', bank: '', last4: '', card: '', mobile: String(t.payer || '').replace(/^233/, '0'),
            email: '', at: String(t.ts || '').replace(' ', 'T') + 'Z', msg: t.txtype == 1 ? 'Payment in' : 'Money out' }); }
        out.sort((a, b) => String(b.at).localeCompare(String(a.at)));
      } catch (e) { return json(res, 502, { error: e.message }); }
      return json(res, 200, { enabled: true, payments: out });
    }
    return json(res, 400, { error: 'Unknown request' });
  }
  if (req.method !== 'POST') return json(res, 405, { error: 'GET or POST' });
  const b = req.body || {};
  if (b.a === 'pricing') { if (who !== 'owner') return json(res, 403, { error: 'Only the owner changes costs' }); return json(res, 200, { settings: await saveSettings(b.settings || {}, by) }); }
  if (b.a === 'push-test') return json(res, 200, { result: await pushAll({ title: 'Skin Lab · test', body: 'Notifications are on. New orders will show up like this.', url: '/admin/', tag: 'test' }) });
  if (b.a === 'sync') {   // re-check one payment with Moolre (if the callback was missed)
    if (!SL.test(String(b.ref || ''))) return json(res, 400, { error: 'Not a Skin Lab payment' });
    try { const o = await confirmPayment(b.ref); return o && o.paid && o.paid.ref === b.ref ? json(res, 200, { ok: true, order: o }) : json(res, 409, { error: 'Moolre says this payment did not go through (or the amount was wrong)' }); }
    catch (e) { return json(res, 502, { error: e.message }); }
  }
  if (b.a === 'ticket' || b.a === 'review') {
    const dir = b.a === 'ticket' ? `support/${str(b.id, 20)}` : `reviews/${str(b.id, 20)}`, doc = /^[\w-]{4,20}$/.test(String(b.id)) ? await loadDoc(dir) : null;
    if (!doc) return json(res, 404, { error: 'Not found' });
    if (b.a === 'ticket') {
      if (b.status && ['open', 'in-progress', 'waiting', 'resolved'].includes(b.status)) doc.status = b.status;
      if (b.assign !== undefined) doc.assigned = str(b.assign, 30);
      (doc.log ||= []).push({ at: Date.now(), by, ...(b.status ? { s: b.status } : {}), ...(b.note ? { note: str(b.note, 600) } : {}), ...(b.assign !== undefined ? { assigned: doc.assigned } : {}) });
    } else {
      if (!['approved', 'hidden', 'pending'].includes(b.status)) return json(res, 400, { error: 'Unknown review state' });
      doc.status = b.status; (doc.log ||= []).push({ at: Date.now(), by, s: b.status });
    }
    await saveDoc(dir, doc); return json(res, 200, { ok: true, doc });
  }
  if (b.a === 'supplier-save') {   // editable supplier cost sheet
    if (who !== 'owner') return json(res, 403, { error: 'Only the owners change supplier costs' });
    const doc = (await loadDoc('settings/cashbox').catch(() => null)) || {};
    doc.supplier = {};
    for (const [k, v] of Object.entries(b.supplier || {})) { const n = Math.max(0, +v || 0); if (n) doc.supplier[k] = n; }
    doc.supplierUpdatedAt = Date.now(); doc.supplierUpdatedBy = by;
    await saveDoc('settings/cashbox', doc);
    return json(res, 200, { ok: true, supplier: await supplierSheet() });
  }
  if (b.a === 'custom-receipt') {   // receipt for a sale made outside the website
    const r = await customReceipt({ phone: b.phone, name: b.name, items: b.items, amount: b.amount, method: b.method, id: b.id });
    return json(res, r && r.ok ? 200 : 502, r && r.ok ? { ok: true, number: r.rec.number, id: r.rec.id } : { error: (r && r.error && r.error.message) || (r && r.skipped) || 'xqivo error' });
  }
  if (b.a === 'cashbox-remove') {   // update how much each partner has taken out
    if (who !== 'owner') return json(res, 403, { error: 'Only the owners change the cash box' });
    const doc = (await loadDoc('settings/cashbox').catch(() => null)) || { removals: { Brian: 0, Baiden: 0 } };
    doc.removals = { Brian: Math.max(0, +b.Brian || 0), Baiden: Math.max(0, +b.Baiden || 0) };
    doc.updatedAt = Date.now(); doc.updatedBy = by;
    await saveDoc('settings/cashbox', doc);
    return json(res, 200, await cashboxCalc());
  }
  if (b.a === 'cashbox-clear') {   // clear the ledger (orders themselves are untouched)
    if (who !== 'owner') return json(res, 403, { error: 'Only the owners clear the cash box' });
    await saveDoc('settings/cashbox', { removals: { Brian: 0, Baiden: 0 }, clearedAt: Date.now(), clearedBy: by });
    return json(res, 200, await cashboxCalc());
  }
  if (b.a === 'capture-create') {   // a guided camera link for one customer's laptop
    const laptop_name = str(b.laptop_name, 80), width_cm = Math.min(60, Math.max(5, +b.width_cm || 0)), height_cm = Math.min(60, Math.max(5, +b.height_cm || 0));
    const parts = Array.isArray(b.required_parts) ? b.required_parts.filter(p => ['Lid', 'Keyboard', 'Bottom'].includes(p)) : [];
    if (!laptop_name || !width_cm || !height_cm || !parts.length) return json(res, 400, { error: 'name, width, height and at least one part are needed' });
    const id = 'CAP-' + Date.now().toString(36).toUpperCase();
    const doc = { id, at: Date.now(), status: 'pending', laptop_name, width_cm, height_cm, required_parts: parts, created_by: by, photo_urls: {}, expires_at: null };
    await saveDoc('capture/' + id, doc);
    return json(res, 200, { ok: true, id });
  }
  if (b.a === 'capture-delete') {   // permanent: photos + record
    const id = String(b.id || '');
    if (!/^CAP-[\w]+$/.test(id)) return json(res, 400, { error: 'Bad capture id' });
    const doc = await loadDoc('capture/' + id).catch(() => null);
    if (doc) {
      for (const url of Object.values(doc.photo_urls || {})) { const m = String(url).match(/storage\/v1\/object\/public\/blob\/(.+)$/); if (m) await del(decodeURIComponent(m[1])).catch(() => {}); }
      await delPrivate('capture/' + id + '.json').catch(() => {});
      await del((await list({ prefix: 'capture/' + id })).blobs.map(x => x.url)).catch(() => {});
    }
    return json(res, 200, { ok: true });
  }
  if (b.a === 'dm-direct') {   // message any customer (order optional) and log it
    const msg = String(b.message || '').trim().slice(0, 640);
    if (!msg) return json(res, 400, { error: 'Write a message first' });
    let ord = null, oid = String(b.id || '');
    if (oid && /^SL-[2-9A-Z]{5}$/.test(oid)) { const fo = await findOrder(oid); ord = fo ? fo.order : null; }
    const r = await dmClient(ord, msg, { phone: String(b.phone || '').trim() || undefined });
    const rec = { id: 'MSG-' + Date.now().toString(36).toUpperCase(), at: Date.now(), to: r && r.ok ? (r.data && r.data.to) || b.phone || '' : (b.phone || (ord && ord.phone) || ''), order: oid || '', message: msg, ok: !!(r && r.ok), by: by, parts: r && r.data && r.data.parts, err: r && !r.ok ? ((r.error && r.error.message) || r.skipped || 'failed') : '' };
    try { await saveDoc('messages/' + rec.id, rec); } catch (e) {}
    if (ord && ord.history) { ord.history.push({ s: 'dm', at: rec.at, by: by, ok: rec.ok, msg: msg.slice(0, 120) }); try { const fo2 = await findOrder(oid); if (fo2) await saveOrder(fo2.dir, ord); } catch (e) {} }
    return json(res, r && r.ok ? 200 : 502, r && r.ok ? { ok: true, to: r.data && r.data.to, parts: r.data && r.data.parts } : { error: rec.err || 'SMS failed' });
  }
  const id = String(b.id || ''); if (!/^SL-[2-9A-Z]{5}$/.test(id)) return json(res, 400, { error: 'Bad order id' });
  if (b.a === 'delete') {
    if (who !== 'owner') return json(res, 403, { error: 'Only the owner can delete orders' });
    const { blobs } = await list({ prefix: `orders/${id}-` }); if (!blobs.length) return json(res, 404, { error: 'No such order' });
    await del(blobs.map(x => x.url)); return json(res, 200, { ok: true, removed: blobs.length });
  }
  const f = await findOrder(id); if (!f) return json(res, 404, { error: 'No such order' });
  const o = f.order; o.history ||= [];
  if (b.a === 'receipt') {   // (re)issue the Xqivo receipt for this paid order
    if (!o.paid) return json(res, 400, { error: 'The order is not paid yet' });
    const r = await sendReceipt(o);
    if (r && (r.ok || !r.skipped)) await saveOrder(f.dir, o);
    return json(res, r && r.ok ? 200 : 502, r && r.ok ? { ok: true, receipt: o.receipt } : { error: (r && r.error && r.error.message) || (r && r.skipped) || 'xqivo error', detail: o.receiptError || null });
  }
  if (b.a === 'dm') {   // text the customer from the admin (Xqivo /v1/messages)
    const msg = String(b.message || '').trim().slice(0, 640);
    if (!msg) return json(res, 400, { error: 'Write a message first' });
    const r = await dmClient(o, msg, { phone: b.phone });
    o.history.push({ s: 'dm', at: Date.now(), by: by, ok: !!(r && r.ok), msg: msg.slice(0, 120) });
    await saveOrder(f.dir, o);
    return json(res, r && r.ok ? 200 : 502, r && r.ok ? { ok: true, to: r.data && r.data.to, parts: r.data && r.data.parts } : { error: (r && r.error && r.error.message) || (r && r.skipped) || 'SMS failed' });
  }
  if (b.a === 'status') {
    const s = b.status; if (!STATUSES.includes(s)) return json(res, 400, { error: 'Unknown status' });
    if (s === 'refunded' && o.paid && o.paid.provider === 'moolre') return json(res, 400, { error: 'This order was paid with Moolre: use Refund, it sends the money back to the customer’s Mobile Money' });
    if (payOn() && !o.paid && FLOW.indexOf(s) > 1 && !b.force) return json(res, 409, { needConfirm: true, error: `${o.id} is not paid yet. Move it to “${s}” anyway?` });
    o.status = s; o.history.push({ s, at: Date.now(), by, ...(b.note ? { note: str(b.note, 300) } : {}) });
  } else if (b.a === 'note') {
    if (b.kind === 'customer') { o.custNote = str(b.note, 400); o.history.push({ s: 'customer-note', at: Date.now(), by }); }
    else { (o.notes ||= []).push({ t: str(b.note, 800), at: Date.now(), by }); }
  } else if (b.a === 'refund') {   // Moolre has no refund call: the money goes back to the number that paid, as a transfer from the wallet
    if (!o.paid || o.paid.provider !== 'moolre') return json(res, 400, { error: 'Only orders paid with Moolre can be refunded here. Refund older Paystack orders in the Paystack dashboard' });
    if (o.refund && ['pending', 'processing', 'processed'].includes(o.refund.status)) return json(res, 409, { error: 'A refund for this order is already in progress' });
    const amount = b.amount ? Math.min(o.paid.amount, Math.max(1, +b.amount)) : o.paid.amount, to = String(b.number || o.paid.payer || '').replace(/\D/g, '').replace(/^233/, '0');
    if (!/^0\d{9}$/.test(to)) return json(res, 400, { error: 'No Mobile Money number for this payment: enter the number to refund to' });
    const P = await import('./_payout.js'), r = await P.sendMoMo({ to, amount, ref: `SkinLabs-${o.id}-REFUND`, reason: `Skin Labs refund ${o.id}` }).catch(e => ({ status: 'failed', msg: e.message }));
    if (r.status === 'failed') return json(res, 502, { error: `Moolre did not send the refund: ${r.msg || 'unknown error'}` });
    o.refund = { status: r.status === 'success' ? 'processed' : 'pending', amount, at: Date.now(), by, reason: str(b.reason, 200), to: to.slice(0, 3) + '****' + to.slice(-3), psId: r.id || null, doneAt: r.status === 'success' ? Date.now() : undefined };
    if (o.refund.status === 'processed') { o.status = 'refunded'; o.history.push({ s: 'refunded', at: Date.now(), by, note: `GH₵${amount} sent back to ${o.refund.to}` }); }
    else { o.status = 'refund-review'; o.history.push({ s: 'refund-review', at: Date.now(), by, note: `GH₵${amount} refund sending to ${o.refund.to}` }); }
  } else return json(res, 400, { error: 'Unknown action' });
  await saveOrder(f.dir, o);
  return json(res, 200, { ok: true, order: o });
}

// The printer's login: the print queue (no prices, phones or payments) and the production steps only.
const PRINT_STEPS = ['artwork', 'printing', 'qc', 'ready', 'hold', 'clarify'];
async function printer(req, res, by, q, b) {
  if (req.method === 'GET') {
    if (q.a !== 'orders') return json(res, 403, { error: 'The printer login only sees the print queue' });
    return json(res, 200, { orders: (await allOrders()).filter(o => o.paid).map(forPrinter), push: !!process.env.VAPID_PUBLIC });   // the printer only ever sees paid orders
  }
  if (req.method !== 'POST') return json(res, 405, { error: 'GET or POST' });
  if (b.a === 'push-test') return json(res, 200, { result: await pushAll({ printer: { title: 'Skin Lab · print queue', body: 'Notifications are on. Paid orders will show up like this.', url: '/printer/', tag: 'test' } }) });
  const id = String(b.id || ''); if (!/^SL-[2-9A-Z]{5}$/.test(id)) return json(res, 400, { error: 'Bad order id' });
  const f = await findOrder(id); if (!f || !f.order.paid) return json(res, 404, { error: 'No paid order with that number' });
  const o = f.order; o.history ||= [];
  if (b.a === 'status') {
    if (!PRINT_STEPS.includes(b.status)) return json(res, 403, { error: 'The printer can only move orders through artwork, printing, quality check and ready' });
    if (payOn() && !o.paid && o.total > 0) return json(res, 409, { error: `${o.id} is not paid yet. Wait for it to show as paid before printing` });
    if (['delivered', 'cancelled', 'refunded', 'refund-review', 'on-the-way'].includes(o.status)) return json(res, 409, { error: `${o.id} is already ${o.status}` });
    o.status = b.status; o.history.push({ s: b.status, at: Date.now(), by: by + ' (printer)', ...(b.note ? { note: str(b.note, 300) } : {}) });
  } else if (b.a === 'note') { (o.notes ||= []).push({ t: str(b.note, 800), at: Date.now(), by: by + ' (printer)' }); }
  else return json(res, 403, { error: 'Not allowed for the printer login' });
  await saveOrder(f.dir, o);
  return json(res, 200, { ok: true, order: forPrinter(o) });
}

// The partner ledger: 60% Baiden / 40% Brian, personal-money approvals, cash-in-hand.
// Every number is computed live from the orders; the removals live in settings/cashbox.
async function cashboxCalc() {
  const doc = (await loadDoc('settings/cashbox').catch(() => null)) || {};
  const removals = { Brian: Math.max(0, +((doc.removals || {}).Brian) || 0), Baiden: Math.max(0, +((doc.removals || {}).Baiden) || 0) };
  const orders = await allOrders();
  let cashIn = 0, supplierBizPaid = 0, stillNeedToPrint = 0, realized = 0, pending = 0;
  let personalBrian = 0, personalBaiden = 0, personalPendingBrian = 0, personalPendingBaiden = 0;
  for (const o of orders) {
    const price = +o.total || 0, cost = +(o.partnerCost != null ? o.partnerCost : (o.cost != null ? o.cost : Math.round(price * 0.55 * 100) / 100));
    const paidBiz = +(o.paid_biz || 0), paidPersonal = +(o.paid_personal || 0), paid = !!o.paid || !!o.customer_paid;
    if (paid) cashIn += price;
    supplierBizPaid += paidBiz;
    stillNeedToPrint += Math.max(0, cost - (paidPersonal + paidBiz));
    const profit = price - cost;
    if (paid) realized += profit; else pending += profit;
    if (paidPersonal > 0 && o.personal_who && o.personal_who !== 'None') {
      if (o.personal_approved) { if (o.personal_who === 'Brian' && !o.personal_repaid) personalBrian += paidPersonal; if (o.personal_who === 'Baiden' && !o.personal_repaid) personalBaiden += paidPersonal; }
      else { if (o.personal_who === 'Brian') personalPendingBrian += paidPersonal; if (o.personal_who === 'Baiden') personalPendingBaiden += paidPersonal; }
    }
  }
  const totalRemoved = removals.Brian + removals.Baiden;
  const cashInHand = cashIn - supplierBizPaid - totalRemoved;
  const round = n => Math.round(n * 100) / 100;
  return {
    removals,
    calc: {
      cashIn: round(cashIn), supplierBizPaid: round(supplierBizPaid), stillNeedToPrint: round(stillNeedToPrint),
      totalRemoved: round(totalRemoved), cashInHand: round(cashInHand), leftAfterPrint: round(cashInHand - stillNeedToPrint),
      realizedProfit: round(realized), pendingProfit: pending, grandTotalProfit: round(realized + pending),
      personalBrian: round(personalBrian), personalBaiden: round(personalBaiden),
      personalPendingBrian: round(personalPendingBrian), personalPendingBaiden: round(personalPendingBaiden),
      baidenShare: round(realized * 0.60), brianShare: round(realized * 0.40),
      baidenCanRemove: round(Math.max(0, realized * 0.60 + personalBaiden - removals.Baiden)),
      brianCanRemove: round(Math.max(0, realized * 0.40 + personalBrian - removals.Brian)),
      baidenPending: round(pending * 0.60), brianPending: round(pending * 0.40),
    },
  };
}

// The supplier side of the cash box: what every product we sell costs us to make.
// Defaults: A3 20 / A4 15 / A5 10 per print, lamination 25 (rough) or 15 (smooth from the other supplier).
// Everything is editable; the item list itself is rebuilt from the live shop on every open, so a new
// pack or skin shows up here automatically — that is the rule.
const SUPPLIER_DEFAULTS = { printA3: 20, printA4: 15, printA5: 10, lamRough: 25, lamSmoothAlt: 15 };
async function supplierSheet() {
  const doc = (await loadDoc('settings/cashbox').catch(() => null)) || {};
  const costs = { ...SUPPLIER_DEFAULTS, ...(doc.supplier || {}) };
  const lam = t => t === 'rough' ? costs.lamRough : costs.lamSmoothAlt;
  const items = [];
  let cat = { packs: [] };
  try { cat = (await import('./catalog.js')).__cat ? {} : cat; } catch (e) {}
  try { const { blobs } = await list({ prefix: 'catalog/' }); const j = blobs.map(b => ({ ...b, pathname: b.pathname.replace(/catalog-/, 'order-') })).sort((a, b) => b.pathname.localeCompare(a.pathname, 'en', { numeric: true }))[0]; if (j) { const r = await fetch(j.url, { cache: 'no-store' }); if (r.ok) cat = await r.json(); } } catch (e) {}
  for (const p of cat.packs || []) {
    const sizes = (p.sheetSizes && p.sheetSizes.length ? p.sheetSizes : ['A5']);
    const perSheet = Math.max(1, Math.ceil((p.items || []).length / 8));
    const print = sizes.reduce((a, sz) => a + (costs['print' + sz] || 0), 0);
    const texture = p.rough ? lam('rough') : lam('smooth');
    items.push({ key: 'pack:' + p.id, name: p.name + ' (' + (p.items || []).length + ' stickers)', kind: 'Sticker pack', cost: Math.round((print + texture + perSheet * costs.printA5) * 100) / 100, note: sizes.join(' + ') + ' print + lamination' });
  }
  const PR = (await import('./_prices.js')).default;
  items.push({ key: 'skin:S', name: 'Laptop skin S', kind: 'Skin', cost: Math.round((costs.printA3 + costs.lamRough) * 100) / 100, note: 'A3 print + lamination' });
  items.push({ key: 'skin:M', name: 'Laptop skin M', kind: 'Skin', cost: Math.round((costs.printA3 + costs.lamRough) * 100) / 100, note: 'A3 print + lamination' });
  items.push({ key: 'skin:L', name: 'Laptop skin L', kind: 'Skin', cost: Math.round((costs.printA3 + costs.lamRough) * 100) / 100, note: 'A3 print + lamination' });
  items.push({ key: 'skin:C', name: 'Laptop skin C (17.3")', kind: 'Skin', cost: Math.round((costs.printA3 + costs.lamRough) * 100) / 100, note: 'A3 print + lamination' });
  items.push({ key: 'kb', name: 'Keyboard skin', kind: 'Skin', cost: Math.round((costs.printA4 + costs.lamRough) * 100) / 100, note: 'A4 print + lamination' });
  items.push({ key: 'tp', name: 'Trackpad skin', kind: 'Skin', cost: Math.round((costs.printA5 + costs.lamRough) * 100) / 100, note: 'A5 print + lamination' });
  items.push({ key: 'decal', name: 'Laptop Art cut-out', kind: 'Decal', cost: Math.round((costs.printA4 + costs.lamRough) * 100) / 100, note: 'A4 print + lamination' });
  return { costs, items, updatedAt: doc.supplierUpdatedAt || null, updatedBy: doc.supplierUpdatedBy || null };
}
