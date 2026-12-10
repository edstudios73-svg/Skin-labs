import handler from '../../api/o.js';
import { run } from '../lib/adapter.mjs';
export default run(handler, (url, ctx) => { const m = /^\/o\/([^/]+)\/?$/.exec(url.pathname); return m ? { id: decodeURIComponent(m[1]) } : {}; });
export const config = { path: ['/o/:id', '/o/:id/', '/api/o', '/api/o/'] };
