# Skin Lab Stickers

Sticker shop for Skin Lab by Baiden Creatives: browse 966 stickers by category and pack, select and order on WhatsApp, or design your own laptop layout.

Static site, no build step. Deploy the folder as-is (Vercel: Framework "Other", no build command, output directory `.`).

- `index.html` — the whole app
- `data.js` — categories, packs and sticker positions
- `atlas/` — one sprite sheet per pack

## Hosting
Live at https://shop.baidencreatives.org on Cloudflare Workers (`wrangler.toml`, `cloudflare/worker.mjs`).
Every push to `main` builds and deploys automatically on Cloudflare (Cloudflare Workers Builds: `sh scripts/cloudflare-build.sh`, then `npx wrangler deploy`).
Print packages and admin skin uploads run on the Netlify copy (`netlify/`), which shares the same Supabase storage.
Auto-deploy: the worker checks GitHub `main` every minute and starts a Cloudflare build when a new commit is not live yet.
