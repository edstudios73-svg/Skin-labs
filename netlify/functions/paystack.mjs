import handler from '../../api/paystack.js';
import { run } from '../lib/adapter.mjs';
export default run(handler);   // Moolre's payment callback lands here
export const config = { path: ['/api/paystack', '/api/paystack/', '/api/moolre', '/api/moolre/'] };
