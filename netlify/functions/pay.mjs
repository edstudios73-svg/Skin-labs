import handler from '../../api/pay.js';
import { run } from '../lib/adapter.mjs';
export default run(handler);
export const config = { path: ['/api/pay', '/api/pay/'] };
