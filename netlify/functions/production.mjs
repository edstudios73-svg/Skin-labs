import handler from '../../api/production.js';
import { run } from '../lib/adapter.mjs';
export default run(handler);
export const config = { path: ['/api/production', '/api/production/'] };
