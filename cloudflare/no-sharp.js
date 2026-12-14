// sharp (native image library) can't run on Cloudflare Workers; the jobs that need it go to IMAGE_HELPER (see worker.mjs).
export default function sharp() { throw new Error('Image processing runs on the image helper, not on Cloudflare'); }
