import handler from '../../api/public.js';
import { run } from '../lib/adapter.mjs';
export default run(handler);
export const config = { path: ['/api/public', '/api/public/'] };
