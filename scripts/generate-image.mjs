// Generate a brand image with Cloudflare Workers AI (Flux) and save it under public/images/.
//
// Live run:
//   node --env-file=.env scripts/generate-image.mjs --prompt "a sack of washed potatoes on jute" --out "public/images/hero.jpg" [--steps 4] [--no-style]
// (The default model flux-1-schnell returns JPEG and ignores --width/--height; prefer a .jpg out name.)
// Pipeline self-test (no network, no credentials needed):
//   node scripts/generate-image.mjs --self-test [--out "public/images/hero-test.png"]
//
// Needs CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN in .env (loaded via --env-file=.env).

import { writeFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';

// flux-1-schnell takes a JSON body { prompt } and returns { result: { image: <base64 JPEG> } }.
// Note: '@cf/black-forest-labs/flux-2-klein-4b' exists but requires a multipart/form-data request,
// not this JSON body, so it is not a drop-in swap here.
const MODEL = '@cf/black-forest-labs/flux-1-schnell';

// Unified art direction, auto-appended to every prompt so all assets share one look.
// Keep this in sync with CLAUDE.md if the brand palette changes.
const STYLE = 'Warm premium agricultural brand aesthetic: olive green, rich brown and cream-beige palette with a muted gold accent, soft natural daylight, earthy organic texture, editorial and refined, photographic depth, no text, no lettering, no watermark, no logo.';

const argv = process.argv.slice(2);
const hasFlag = (name) => argv.includes('--' + name);
function arg(name, def) {
  const i = argv.indexOf('--' + name);
  if (i === -1) return def;
  const v = argv[i + 1];
  return v && !v.startsWith('--') ? v : def;
}

async function save(path, buffer) {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, buffer);
  return buffer.length;
}

// --- self-test: proves base64 decode + mkdir + write without API credentials ---
if (hasFlag('self-test')) {
  const onePxPng = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  const buf = Buffer.from(onePxPng, 'base64');
  const path = arg('out', 'public/images/hero-test.png');
  const n = await save(path, buf);
  if (n !== buf.length || buf.length < 60) throw new Error('self-test failed: file not written correctly');
  console.log(`self-test OK: wrote ${path} (${n} bytes). Base64 decode, folder create and file save all work.`);
  process.exit(0);
}

const prompt = arg('prompt');
const out = arg('out');
if (!prompt || !out) {
  console.error('Usage: node --env-file=.env scripts/generate-image.mjs --prompt "..." --out "public/images/name.jpg" [--steps 4] [--no-style]');
  process.exit(1);
}

const { CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_API_TOKEN } = process.env;
if (!CLOUDFLARE_ACCOUNT_ID || !CLOUDFLARE_API_TOKEN) {
  console.error('Missing CLOUDFLARE_ACCOUNT_ID or CLOUDFLARE_API_TOKEN. Put them in .env and run with:  node --env-file=.env scripts/generate-image.mjs ...');
  process.exit(1);
}

const width = Number(arg('width', 1024));
const height = Number(arg('height', 1024));
const steps = Math.min(Math.max(Number(arg('steps', 4)) || 4, 1), 8); // flux-1-schnell: 1-8
const fullPrompt = hasFlag('no-style') ? prompt : `${prompt} ${STYLE}`;
const url = `https://api.cloudflare.com/client/v4/accounts/${CLOUDFLARE_ACCOUNT_ID}/ai/run/${MODEL}`;

// flux-1-schnell takes { prompt, steps } and rejects unknown props (no width/height).
// Only pass dimensions to models that accept them.
const body = { prompt: fullPrompt, steps };
if (!MODEL.includes('flux-1-schnell')) { body.width = width; body.height = height; }

const res = await fetch(url, {
  method: 'POST',
  headers: { Authorization: `Bearer ${CLOUDFLARE_API_TOKEN}`, 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

const ctype = res.headers.get('content-type') || '';
let buffer;
if (ctype.includes('application/json')) {
  const data = await res.json();
  if (!res.ok || data.success === false) {
    console.error('Cloudflare error:', JSON.stringify(data.errors || data, null, 2));
    process.exit(1);
  }
  const b64 = data.result && data.result.image;
  if (!b64) {
    console.error('No image field in response:', JSON.stringify(data).slice(0, 400));
    process.exit(1);
  }
  buffer = Buffer.from(b64, 'base64');
} else {
  if (!res.ok) {
    console.error('Cloudflare HTTP', res.status, (await res.text()).slice(0, 400));
    process.exit(1);
  }
  buffer = Buffer.from(await res.arrayBuffer());
}

const n = await save(out, buffer);
console.log(`Saved ${out} (${n.toLocaleString()} bytes).`);
