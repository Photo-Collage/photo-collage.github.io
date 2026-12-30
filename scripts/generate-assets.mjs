// Generates the app/site graphics with the OpenAI Images API from scripts/asset-prompts.jsonl.
//
//   OPENAI_API_KEY=sk-... node scripts/generate-assets.mjs                 all sections
//   OPENAI_API_KEY=sk-... node scripts/generate-assets.mjs stickers frames only these sections
//
// Options (environment variables):
//   OPENAI_IMAGE_MODEL   default gpt-image-1
//   IMAGE_QUALITY        low | medium | high (default high)
//   CONCURRENCY          parallel requests (default 3)
//   LIMIT                stop after N new images, handy for a test run
//
// Files that already exist are skipped, so the script can be re-run after an interruption.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';

const key = process.env.OPENAI_API_KEY;
if (!key) {
  console.error('Set OPENAI_API_KEY first.');
  process.exit(1);
}
const model = process.env.OPENAI_IMAGE_MODEL || 'gpt-image-1';
const quality = process.env.IMAGE_QUALITY || 'high';
const concurrency = Number(process.env.CONCURRENCY || 3);
const limit = Number(process.env.LIMIT || Infinity);
const sections = process.argv.slice(2);

const all = readFileSync('scripts/asset-prompts.jsonl', 'utf8')
  .split('\n')
  .filter(Boolean)
  .map((l) => JSON.parse(l));
const todo = all
  .filter((it) => !sections.length || sections.includes(it.section))
  .filter((it) => !existsSync(join('public/assets', it.file)))
  .slice(0, limit);

console.log(`${todo.length} images to generate with ${model} (${quality})`);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function generate(it) {
  const jpeg = it.file.endsWith('.jpg');
  const body = {
    model,
    prompt: it.prompt,
    size: it.size,
    quality,
    n: 1,
    output_format: jpeg ? 'jpeg' : 'png',
    background: it.background === 'transparent' ? 'transparent' : 'opaque',
  };
  for (let attempt = 1; attempt <= 5; attempt++) {
    const res = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      const json = await res.json();
      const b64 = json.data?.[0]?.b64_json;
      if (!b64) throw new Error('no image in the response');
      const path = join('public/assets', it.file);
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, Buffer.from(b64, 'base64'));
      return;
    }
    const text = await res.text();
    if (res.status === 429 || res.status >= 500) {
      const wait = 5000 * attempt;
      console.warn(`  ${it.file}: ${res.status}, retrying in ${wait / 1000}s`);
      await sleep(wait);
      continue;
    }
    throw new Error(`${res.status} ${text.slice(0, 300)}`);
  }
  throw new Error('gave up after 5 attempts');
}

let done = 0;
let failed = 0;
const queue = [...todo];
await Promise.all(
  Array.from({ length: concurrency }, async () => {
    while (queue.length) {
      const it = queue.shift();
      try {
        await generate(it);
        done++;
        console.log(`[${done + failed}/${todo.length}] ${it.file}`);
      } catch (e) {
        failed++;
        console.error(`[${done + failed}/${todo.length}] FAILED ${it.file}: ${e.message}`);
      }
    }
  }),
);
console.log(`Done: ${done} generated, ${failed} failed.`);
