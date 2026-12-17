import handler from '../../api/testimony.js';
import { run } from '../lib/adapter.mjs';
export default run(handler);
export const config = { path: ['/api/testimony', '/api/testimony/'] };
