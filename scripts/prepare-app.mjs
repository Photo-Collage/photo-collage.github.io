// Builds the web bundle for the Android app from the site build:
// copies dist/ to dist-app/ and makes every language's /app/ page the start page,
// so "home" inside the app is the app home, not the website landing.
import { cpSync, rmSync, existsSync, copyFileSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const src = 'dist';
const out = 'dist-app';
if (!existsSync(join(src, 'app', 'index.html'))) {
  console.error('dist/app/index.html is missing. Run `astro build` first.');
  process.exit(1);
}
rmSync(out, { recursive: true, force: true });
cpSync(src, out, { recursive: true });

let n = 0;
const swap = (dir) => {
  const app = join(out, dir, 'app', 'index.html');
  if (existsSync(app)) {
    copyFileSync(app, join(out, dir, 'index.html'));
    n++;
  }
};
swap('');
for (const entry of readdirSync(out, { withFileTypes: true })) {
  if (entry.isDirectory() && /^[a-z]{2}(-[a-z]{2})?$/.test(entry.name)) swap(entry.name);
}
console.log(`dist-app ready: app home set for ${n} languages`);

// Capacitor serves the root index.html for any path without a file extension (SPA mode),
// so /ru/app/ would load the English home, which redirects to /ru/app/ again: a white screen.
// Point every internal page link at its index.html file instead.
const dirLink = /(["'])(\/(?:[\w.-]+\/)+)([?#][^"']*)?\1/g; // "/ru/studio/?x" -> "/ru/studio/index.html?x"
const rootLink = /((?:href|action)=")\/([?#][^"]*)?"/g; // href="/" -> href="/index.html"
let files = 0;
const walk = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name !== '_astro' && e.name !== 'assets') walk(p);
    } else if (e.name.endsWith('.html')) {
      const html = readFileSync(p, 'utf8');
      const out = html
        .replace(dirLink, (_, q, path, rest = '') => `${q}${path}index.html${rest}${q}`)
        .replace(rootLink, (_, attr, rest = '') => `${attr}/index.html${rest}"`);
      if (out !== html) {
        writeFileSync(p, out);
        files++;
      }
    }
  }
};
walk(out);
console.log(`dist-app links point to index.html files in ${files} pages`);
