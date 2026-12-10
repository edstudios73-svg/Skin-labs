import handler from '../../api/art.js';
import { run } from '../lib/adapter.mjs';
export default run(handler);
export const config = { path: ['/api/art', '/api/art/'] };
