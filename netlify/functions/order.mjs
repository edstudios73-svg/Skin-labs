import handler from '../../api/order.js';
import { run } from '../lib/adapter.mjs';
export default run(handler);
export const config = { path: ['/api/order', '/api/order/'] };
