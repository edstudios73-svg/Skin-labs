#!/bin/sh
# Cloudflare build: the same static shop as Netlify, plus a _headers file made from netlify.toml.
# The worker (cloudflare/worker.mjs) handles the print pack redirects itself, so no _redirects file.
set -e
sh "$(dirname "$0")/netlify-build.sh"
rm -f dist/_redirects
python3 - <<'PY'
import tomllib
rules = tomllib.load(open('netlify.toml', 'rb')).get('headers', [])
out = []
for r in rules:
    out.append(r['for'])
    out += [f"  {k}: {v}" for k, v in r['values'].items()]
open('dist/_headers', 'w').write('\n'.join(out) + '\n')
print(f"_headers: {len(rules)} rules")
PY
