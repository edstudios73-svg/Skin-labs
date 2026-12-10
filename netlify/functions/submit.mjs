import handler from '../../api/submit.js';
import { run } from '../lib/adapter.mjs';
export default run(handler);
export const config = { path: ['/api/submit', '/api/submit/'] };
