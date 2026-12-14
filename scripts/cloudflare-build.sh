#!/bin/sh
# Cloudflare build: the same static shop as Netlify, plus a _headers file made from netlify.toml.
# The worker (cloudflare/worker.mjs) handles the print pack redirects itself, so no _redirects file.
set -e
sh "$(dirname "$0")/netlify-build.sh"
rm -f dist/_redirects
node --input-type=module <<'JS'
// netlify.toml [[headers]] blocks -> dist/_headers (no TOML library needed: the blocks are simple)
import { readFileSync, writeFileSync } from 'node:fs';
const out = [];
for (const block of readFileSync('netlify.toml', 'utf8').split('[[headers]]').slice(1)) {
  const path = /for\s*=\s*"([^"]+)"/.exec(block); if (!path) continue;
  const vals = block.split(/\[headers\.values\]/)[1] || '';
  out.push(path[1], ...[...vals.matchAll(/^\s*([A-Za-z-]+)\s*=\s*"([^"]*)"/gm)].map(m => `  ${m[1]}: ${m[2]}`));
}
writeFileSync('dist/_headers', out.join('\n') + '\n');
console.log('_headers:', out.filter(l => l.startsWith('/')).length, 'rules');
JS
# the commit being deployed, so the worker's timer can tell when GitHub main has moved on (see cloudflare/worker.mjs)
git rev-parse HEAD > dist/version.txt 2>/dev/null || echo unknown > dist/version.txt
