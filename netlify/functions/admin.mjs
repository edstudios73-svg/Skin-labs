import handler from '../../api/admin.js';
import { run } from '../lib/adapter.mjs';
export default run(handler);
export const config = { path: ['/api/admin', '/api/admin/'] };
