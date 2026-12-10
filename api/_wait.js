// Keep work running after the response is sent (Netlify context.waitUntil, or Vercel's when it runs there).
export function waitUntil(p) {
  const n = globalThis.__slCtx; if (n && typeof n.waitUntil === 'function') return n.waitUntil(p);
  const v = globalThis[Symbol.for('@vercel/request-context')]?.get?.(); if (v && typeof v.waitUntil === 'function') return v.waitUntil(p);
}
