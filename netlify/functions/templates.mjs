import handler from '../../api/templates.js';
import { run } from '../lib/adapter.mjs';
export default run(handler);
export const config = { path: ['/api/templates', '/api/templates/'] };
