// Copy rhythm check: flags lists whose items are all about the same length,
// and items whose sentences are all about the same length. Also flags dashes and emoji.
// Run: npx tsx scripts/rhythm.ts [lang ...]
import { LANGS, LANG_CODES, guideFor, type Lang } from '../src/i18n';
import { TOOL_SLUGS } from '../src/tools';

const wide = (s: string) => [...s].filter((c) => (c.codePointAt(0) ?? 0) > 0x2e80).length;
// Rough length: words for spaced scripts, characters / 2 for CJK.
const len = (s: string) => (s.match(/[\p{L}\p{N}]+/gu)?.length ?? 0) + Math.round(wide(s) / 2);
const sentences = (s: string) => s.split(/(?<=[.!?。！？])\s*/u).filter((x) => x.trim().length > 1);
const cv = (xs: number[]) => {
  const m = xs.reduce((a, b) => a + b, 0) / xs.length;
  const sd = Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / xs.length);
  return m ? sd / m : 0;
};

const langs = (process.argv.slice(2) as Lang[]).length ? (process.argv.slice(2) as Lang[]) : LANG_CODES;
let problems = 0;
for (const lang of langs) {
  const t = LANGS[lang].strings;
  const lists: [string, string[]][] = [
    ['steps', t.steps.map((x) => x[1])],
    ['features', t.features.map((x) => x[1])],
    ['faq', t.faq.map((x) => x[1])],
  ];
  for (const slug of TOOL_SLUGS) {
    const g = guideFor(lang, slug);
    if (!g) continue;
    lists.push([`${slug}.steps`, g.steps.map((x) => x[1])], [`${slug}.tips`, g.tips.map((x) => x[1])], [`${slug}.faq`, g.faq.map((x) => x[1])]);
  }
  const out: string[] = [];
  for (const [name, items] of lists) {
    const lens = items.map(len);
    if (cv(lens) < 0.3) out.push(`  list "${name}" too even: ${lens.join(' / ')} (cv ${cv(lens).toFixed(2)})`);
    let flat = 0;
    for (const it of items) {
      const ss = sentences(it).map(len);
      if (ss.length >= 2 && cv(ss) < 0.15) flat++;
    }
    if (flat > 1) out.push(`  list "${name}": ${flat} items with equal-length sentences`);
  }
  const all = JSON.stringify(t) + JSON.stringify(TOOL_SLUGS.map((s) => guideFor(lang, s)));
  const dashes = (all.match(/ [—–] |—/g) ?? []).length;
  if (dashes) out.push(`  dashes: ${dashes}`);
  if (/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(all)) out.push('  emoji found');
  if (out.length) {
    problems += out.length;
    console.log(lang + '\n' + out.join('\n'));
  }
}
console.log(problems ? `\n${problems} problems` : 'ok');
