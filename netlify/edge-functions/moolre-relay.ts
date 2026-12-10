// Relays the shop's Moolre calls from Netlify's edge network. Moolre refuses calls from the
// serverless function servers (403), so api/_lib.js retries through here. Only Moolre's own
// payment paths are forwarded, and only with the caller's own Moolre key headers.
import type { Config } from "@netlify/edge-functions";

const ALLOWED = /^\/(embed\/link|open\/transact\/(status|transfer|validate)|open\/account\/status)$/;

export default async (req: Request) => {
  const path = new URL(req.url).pathname.replace(/^\/moolre-relay/, "");
  if (req.method !== "POST" || !ALLOWED.test(path)) return new Response("Not found", { status: 404 });
  const h = new Headers({ "Content-Type": "application/json" });
  for (const k of ["X-API-USER", "X-API-PUBKEY", "X-API-KEY"]) { const v = req.headers.get(k); if (v) h.set(k, v); }
  if (!h.get("X-API-USER")) return new Response(JSON.stringify({ relay: "no X-API-USER header" }), { status: 400 });
  const r = await fetch("https://api.moolre.com" + path, { method: "POST", headers: h, body: await req.text() });
  if (r.status === 403) console.log("moolre refused the relay from", Netlify.context?.server?.region);
  return new Response(await r.text(), { status: r.status, headers: { "content-type": r.headers.get("content-type") || "application/json", "cache-control": "no-store" } });
};

export const config: Config = { path: "/moolre-relay/*" };
