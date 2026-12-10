import handler from '../../api/subscribe.js';
import { run } from '../lib/adapter.mjs';
export default run(handler);
export const config = { path: ['/api/subscribe', '/api/subscribe/'] };
