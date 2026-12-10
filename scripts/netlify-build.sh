#!/bin/sh
# Netlify build: copy the static shop into dist/ (leaves out the server code, tools and screenshots).
set -e
rm -rf dist && mkdir dist
for f in * .well-known; do
  [ -e "$f" ] || continue
  case "$f" in dist|api|netlify|node_modules|scripts|review-screenshots|package.json|package-lock.json|vercel.json|netlify.toml|README.md|laptops3d-sources.json) continue;; esac
  cp -al "$f" dist/ 2>/dev/null || cp -R "$f" dist/
done
rm -rf dist/print/packs dist/print/singles   # served from GitHub (see netlify.toml)
echo "dist ready: $(find dist -type f | wc -l) files"
