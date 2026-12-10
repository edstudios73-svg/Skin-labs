import handler from '../../api/catalog.js';
import { run } from '../lib/adapter.mjs';
export default run(handler, url => {
  const p = url.pathname; let m;
  if (/^\/api\/skins\/?$/.test(p)) return { kind: 'skins' };
  if ((m = /^\/skins\/(sk-[^/]+)$/.exec(p))) return { kind: 'skins', f: decodeURIComponent(m[1]) };
  if ((m = /^\/print\/skins\/(sk-[^/]+)$/.exec(p))) return { kind: 'skins', f: 'print/skins/' + decodeURIComponent(m[1]) };
});
export const config = { path: ['/api/catalog', '/api/catalog/', '/api/skins', '/api/skins/', '/skins/sk-*', '/print/skins/sk-*'] };
