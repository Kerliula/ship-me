#!/usr/bin/env node
/**
 * Draw every requirement as one simple row: what happens, what must happen then, and what
 * the app really does.
 *
 *   node rules.mjs docs/rules/<slug>.json
 *
 *   --out <file>          where to write the picture (default: next to the JSON file)
 *   --theme dark|light    use one theme (default: follow the viewer)
 *   --skip-code           do not check that the places in the code exist
 *
 * rules.md explains the JSON file. Run it from the project folder. The script refuses a
 * rule that nobody can check, a rule that is missing, and a "works" without proof. It has
 * no dependencies. Node 18+.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { argv, opt, input, stop, width, codeWord, styles, esc, n, text } from './draw.mjs';

const EDGE = 16, PAD = 20, TOP = 100, GAP = 34, IN = 12, LINE = 17, SIZE = 12.5;
const COL = 252, MANY = { rules: 12, examples: 16 };
const DONE = /^requests?\s+(\d+(?:(?:\s*,\s*|\s+and\s+)\d+)*)$/i;
// A result with one of these words cannot be checked: two people can read it differently.
const VAGUE = /\b(correct(ly)?|proper(ly)?|appropriate(ly)?|as (expected|needed|usual)|normal(ly)?|quick(ly)?|fast|soon|immediately|instantly|reasonable|works?|etc)\b/i;
const vagueIn = (s) => { const t = String(s ?? '').replace(/"[^"]*"|“[^”]*”/g, ''); return /\d/.test(t) ? null : t.match(VAGUE); };   // a number or a quoted text makes it clear

const [src, map] = input('node rules.mjs docs/rules/<slug>.json [--out <file>] [--theme dark|light] [--skip-code]');
const theme = opt('theme');
const rules = map.rules ?? [], not = map.not ?? [];
const problems = [];
const say = (s) => problems.push(s);

// ---------------------------------------------------------------- simple words
/** Break a text into lines that fit. */
function wrap(s, max, size = SIZE, bold = false) {
  const lines = [''];
  for (const word of String(s).split(/\s+/)) {
    const next = lines.at(-1) ? `${lines.at(-1)} ${word}` : word;
    if (width(next, size, bold) <= max) lines[lines.length - 1] = next; else lines.push(word);
  }
  return lines;
}
function checkText(where, s, max, lines, size = SIZE, bold = false) {
  if (!String(s ?? '').trim()) return say(`${where} is empty.`);
  const got = wrap(s, max, size, bold);
  if (got.length > lines || got.some((l) => width(l, size, bold) > max)) say(`${where}: "${s}" is too long. Use about ${Math.floor((max * lines * 0.9) / (size * 0.52))} letters.`);
  const code = codeWord(s, map.allow);
  if (code) say(`${where}: "${code}" is a code word. Say what a person sees. (A product name can go in "allow".)`);
}

// ---------------------------------------------------------------- checks: can a person check this rule?
const real = rules.some((r) => (r.code ?? []).length || (r.examples ?? []).some((e) => e.got || e.skip));
const cols = real ? 3 : 2;
const full = EDGE * 2 + PAD * 2 + COL * cols + GAP * (cols - 1);
const inner = COL - IN * 2;

if (!map.title) say('There is no "title".');
if (!rules.length) say('There are no "rules".');
const ids = rules.map((r) => String(r.id));
ids.forEach((id, i) => {
  if (!/^R\d+$/.test(id)) say(`Rule "${id}": use the number from the problem file, for example "R1".`);
  if (ids.indexOf(id) !== i) say(`Rule "${id}" is there two times.`);
});
for (const r of rules) {
  r.examples ??= []; r.code = [r.code ?? []].flat();
  checkText(`${r.id}, "rule"`, r.rule, full - EDGE * 2 - PAD * 2 - 44, 1, 15, true);
  if (r.open) checkText(`${r.id}, "open"`, r.open, full - EDGE * 2 - PAD * 2 - 40, 2);
  if (!r.examples.length) say(`${r.id} has no example. Without an example, nobody can check the rule.`);
  const agreed = r.examples.filter((e) => !e.found && !e.skip).length;
  if (agreed > 4) say(`${r.id} has ${agreed} examples. Use 4 or fewer, or make two rules.`);
  r.examples.forEach((e, i) => {
    const where = `${r.id}, example ${i + 1}`;
    checkText(`${where}, "when"`, e.when, inner, 3);
    checkText(`${where}, "then"`, e.then, inner, 3);
    const vague = vagueIn(e.then);
    if (vague) say(`${where}: "${vague[0]}" cannot be checked. Say what the person sees, with a number if there is one.`);
    if (e.skip) checkText(`${where}, "skip"`, e.skip, inner, 2);
    if (e.skip && e.got) say(`${where}: use "got" or "skip", not both.`);
    if (e.got) checkText(`${where}, "got"`, e.got, inner - 24, 3);
    if (e.got && typeof e.ok !== 'boolean') say(`${where}: "got" needs "ok": true or false.`);
    if (e.got && !e.proof) say(`${where}: "got" needs "proof", for example "request 4".`);
    if (!e.got && (e.ok !== undefined || e.proof)) say(`${where}: "ok" and "proof" need "got", the real result.`);
    if (e.ok === true && !r.code.length) say(`${where}: it works, but ${r.id} has no "code". Say where the rule is in the code.`);
  });
}

// ---------------------------------------------------------------- checks: is it the same as the other files?
const notes = [];
if (map.source && existsSync(map.source)) {
  const problem = readFileSync(map.source, 'utf8');
  const built = problem.split(/^(?=#{2,3} )/m).filter((p) => !/^#+ .*(out of scope|not touch)/i.test(p)).join('');   // a requirement that was dropped may stay there
  const wanted = [...new Set([...built.matchAll(/^\s*[-*]\s*\**(R\d+)\b/gm)].map((m) => m[1]))];
  if (!wanted.length) say(`${map.source} has no requirements yet. Write them there first, one on each line: "- R1 — ...". Then this script can find a rule that is missing.`);
  for (const id of wanted) if (!ids.includes(id)) say(`${id} is in ${map.source}, but not in the picture.`);
  if (wanted.length) for (const id of ids) if (!wanted.includes(id)) say(`${id} is in the picture, but not in ${map.source}.`);
  // A script cannot know which rule a sentence belongs to, so it only makes the list.
  const parts = problem.split(/^(?=## )/m).filter((p) => /^## (States|Rules|Limits|Must always stay true|Edge cases|What else this touches)\b/.test(p));
  const lines = parts.flatMap((p) => p.match(/^(?:[-*]|\d+\.) .+(?:\n {2,}\S.*)*/gm) ?? []).filter((l) => !/^(?:[-*]|\d+\.) [^:]*:\**\s*not relevant/i.test(l));
  if (!parts.length) notes.push(`${map.source} has no part "States", "Rules", "Limits", "Must always stay true", "Edge cases" or "What else this touches", so nothing was compared. Write them, and run this again.`);
  for (const p of parts) if (/\n\s*[\w|]/.test(p) && !/^(?:[-*]|\d+\.) /m.test(p)) notes.push(`"${p.split('\n')[0].slice(3)}" in ${map.source} is not a list. Write one rule on each line, and run this again.`);
  if (!real && lines.length) notes.push(`Compare by hand. Each of these lines must be in one of the rules above. If one is not, a rule is missing:\n${lines.map((l) => '  ' + l.replace(/\s+/g, ' ')).join('\n')}`);
} else notes.push(`Not compared with the problem file${map.source ? `: ${map.source} does not exist yet` : ': there is no "source"'}.`);

const proven = rules.flatMap((r) => r.examples.map((e, i) => [`${r.id}, example ${i + 1}`, e])).filter(([, e]) => e.got && e.proof);
if (proven.length && !(map.checks && existsSync(map.checks))) say(`"checks" must name the verification file, because "got" comes from it.${map.checks ? ` ${map.checks} does not exist.` : ''}`);
else if (proven.length) {
  const parts = new Map();
  for (const p of readFileSync(map.checks, 'utf8').split(/^(?=#{2,3} )/m)) {
    const num = p.match(/^### (\d+)\./)?.[1];
    if (num && parts.has(num)) say(`${map.checks} has two requests with the number ${num}. Continue the numbers in a new run.`);
    if (num) parts.set(num, p);
  }
  for (const [where, e] of proven) {
    const nums = String(e.proof).trim().match(DONE)?.[1].match(/\d+/g) ?? [];
    if (!nums.length) say(`${where}: "proof" must be "request 4" or "requests 4, 5", with the numbers from ${map.checks}.`);
    const marks = nums.map((num) => {
      if (!parts.has(num)) return say(`${where}: ${map.checks} has no request ${num}.`);
      const mark = parts.get(num).match(/^[\s>*-]*Result[\s:*]*(✅|❌|❓)/m)?.[1];
      if (!mark) say(`${where}: request ${num} has no line "Result: ✅", "Result: ❌" or "Result: ❓".`);
      return mark;
    });
    if (e.ok === true && marks.includes('❌')) say(`${where}: "ok" is true, but request ${nums[marks.indexOf('❌')]} says ❌.`);
    if (e.ok === true && marks.includes('❓')) say(`${where}: "ok" is true, but request ${nums[marks.indexOf('❓')]} says ❓. No rule decides it, so it proves nothing.`);
    if (e.ok === false && marks.some(Boolean) && !marks.includes('❌')) say(`${where}: "ok" is false, but ${e.proof} does not say ❌.`);
  }
}
if (!argv.includes('--skip-code')) for (const r of rules) for (const place of r.code) {
  const [, file, from, to] = String(place).match(/^(.+?)(?::(\d+)(?:-(\d+))?)?$/) ?? [];
  if (!file || !existsSync(file)) say(`${r.id}: the file ${file} does not exist. Run this from the project folder.`);
  else if (Number(to ?? from ?? 1) > readFileSync(file, 'utf8').split('\n').length) say(`${r.id}: ${file} has no line ${to ?? from}.`);
}
if (problems.length) stop(problems, 'rules');
if (rules.length > MANY.rules) notes.push(`${rules.length} rules are many. Ask the developer if this work can be two smaller parts.`);
const examples = rules.flatMap((r) => r.examples).length;
if (!real && examples > MANY.examples) notes.push(`${examples} examples make a long picture. Keep the ones that could surprise the developer.`);

// ---------------------------------------------------------------- what is true now
const state = (r, e) => e.got ? (e.ok ? 'works' : 'wrong') : e.skip ? 'skipped' : r.code.length ? 'built' : 'later';
for (const r of rules) {
  const all = r.examples.map((e) => (e.state = state(r, e)));
  r.state = all.includes('wrong') ? 'wrong' : all.every((s) => s === 'works') ? 'works' : all.includes('works') ? 'partly' : all.includes('built') ? 'built' : all[0];
}
const count = (s) => rules.filter((r) => r.state === s);
const names = (rs) => rs.map((r) => r.id).join(', ');
const line = (s, one, more) => { const rs = count(s); return rs.length ? `${rs.length} ${rs.length === 1 ? one : more}: ${names(rs)}.` : ''; };
const total = `${rules.length} rule${rules.length === 1 ? '' : 's'}`;
const works = count('works').length, open = rules.filter((r) => r.open);
const heading = !real ? `${total}. Is each one right? Is one missing?`
  : works === rules.length ? `The app does what ${rules.length === 1 ? 'the rule says' : `all ${total} say`}.`
    : [works || count('wrong').length ? `${works} of ${total} work${rules.length === 1 ? 's' : ''}.` : `${total}.`, line('wrong', 'does not work', 'do not work'), line('partly', 'is only partly checked', 'are only partly checked'),
      line('built', 'is built, but not checked', 'are built, but not checked'), line('skipped', 'was not checked', 'were not checked'), line('later', 'is not built yet', 'are not built yet')].filter(Boolean).join(' ');
const title = heading + (open.length ? ` Not sure yet: ${names(open)}.` : '');

// ---------------------------------------------------------------- picture
const svg = [];
const left = EDGE + PAD, x = (c) => left + c * (COL + GAP);
const mark = (cx, cy, ok) => `<path class="mark" d="${ok ? `M${cx - 5} ${cy}l3.5 4 7-8.5` : `M${cx - 4.5} ${cy - 4.5}l9 9m0-9l-9 9`}"/>`;
const head = wrap(title, full - EDGE * 2 - 8, 13);
head.forEach((l, i) => svg.push(text(EDGE + 4, 51 + i * 18, l, 'm', ' style="font-size:13px"')));
let y = TOP + (head.length - 1) * 18;
['What happens', 'What must happen then', 'What the app really does'].slice(0, cols).forEach((s, c) => svg.push(text(x(c) + 2, y - 8, s, 'm')));
const top = y;
y += 12;
rules.forEach((r, i) => {
  if (i) { svg.push(`<line class="lane" x1="${EDGE}" y1="${y}" x2="${full - EDGE}" y2="${y}"/>`); y += 12; }
  const w = width(r.id, 11, true) + 14, look = r.state === 'works' ? ' on' : r.state === 'wrong' ? ' no' : '';
  svg.push(`<rect class="c${look}" x="${left}" y="${y}" width="${n(w)}" height="20" rx="10"/>`, text(left + w / 2, y + 14, r.id, 'ct' + look, ' text-anchor="middle"'), text(left + w + 9, y + 15, r.rule, 't', ' style="font-size:15px"'));
  y += 30;
  for (const e of r.examples) {
    const last = { works: e.got, wrong: e.got, skipped: `Not checked: ${e.skip}`, built: 'Built. Not checked yet.', later: 'Not built yet' }[e.state];
    const shown = e.state === 'works' || e.state === 'wrong';
    if (e.found) y += 9;
    const cells = [['same', wrap(e.when, inner)], ['changed', wrap(e.then, inner)], [{ works: 'new', wrong: 'stop' }[e.state] ?? 'other', wrap(last, shown ? inner - 24 : inner)]].slice(0, cols);
    const h = Math.max(...cells.map(([, ls]) => ls.length)) * LINE + 17;
    cells.forEach(([kind, ls], c) => {
      if (c) svg.push(`<path class="line" d="M${x(c) - GAP + 4} ${y + h / 2}H${x(c) - 5}"/><path class="head" d="M${x(c) - 11} ${y + h / 2 - 5}l6 5-6 5"/>`);
      const at = c === 2 && shown ? 24 : 0, up = y + (h - ls.length * LINE) / 2 + 12.5;
      svg.push(`<g class="box ${kind}"><rect x="${x(c)}" y="${y}" width="${COL}" height="${h}" rx="7"/>${at ? mark(x(c) + IN + 6, y + h / 2, e.state === 'works') : ''}${ls.map((l, k) => text(x(c) + IN + at, up + k * LINE, l, 'x')).join('')}</g>`);
    });
    if (e.found) svg.push(`<rect class="pill" x="${x(0) + 10}" y="${y - 9}" width="112" height="17" rx="8.5"/>`, text(x(0) + 66, y + 3.5, 'found in the test', 'pt', ' text-anchor="middle"'));
    y += h + 8;
  }
  if (r.open) {
    const ls = wrap(`Not sure yet: ${r.open}`, full - EDGE * 2 - PAD * 2 - 24);
    svg.push(`<g class="ask"><rect x="${left}" y="${y}" width="${full - EDGE * 2 - PAD * 2}" height="${ls.length * LINE + 13}" rx="7"/>${ls.map((l, k) => text(left + IN, y + 19 + k * LINE, l, 'x')).join('')}</g>`);
    y += ls.length * LINE + 21;
  }
  y += 6;
});
const bottom = y;
if (not.length) {
  y += 26;
  svg.push(text(EDGE + 4, y, 'We will not build', 't'));
  for (const l of wrap(not.join('  ·  '), full - EDGE * 2 - 8)) svg.push(text(EDGE + 4, y += 19, l, 'm'));
}
const height = n(y + 22);
const dark = `.x{fill:#f1f0ec}.new .x{fill:#c5f0df}.stop .x{fill:#fbdccf}.other .x{fill:#b4b3ad}.new .mark{stroke:#5dcaa5}.stop .mark{stroke:#f0997b}.c.no{fill:#d85a30;stroke:#d85a30}.ct.no{fill:#fff}.ask rect{fill:#4a3606;stroke:#e0b040}.ask .x{fill:#fae3a6}`;
const light = `.x{fill:#1f1f1d}.new .x{fill:#04342c}.stop .x{fill:#4a1b0c}.other .x{fill:#5a5953}.new .mark{stroke:#0f7a58}.stop .mark{stroke:#c2441c}.c.no{fill:#c2441c;stroke:#c2441c}.ct.no{fill:#fff}.ask rect{fill:#fff4d1;stroke:#c9930f}.ask .x{fill:#4d3800}`;
const css = `${styles(theme)}\n.x{font-size:${SIZE}px}.mark{fill:none;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}${theme === 'dark' ? dark : theme === 'light' ? light : `${light}\n@media (prefers-color-scheme:dark){${dark}}`}`;

// ---------------------------------------------------------------- the same in words: a table for the chat and the summary
const cell = (s) => String(s).replace(/\|/g, '\\|');
const words = [`**${map.title}** — ${title}`, '',
  real ? '| Rule | What happens | What must happen then | What the app really does | In the code |' : '| Rule | What happens | What must happen then |', real ? '|---|---|---|---|---|' : '|---|---|---|'];
for (const r of rules) r.examples.forEach((e, i) => {
  const row = [i ? '' : `**${r.id}** ${r.rule}${r.open ? ` — Not sure yet: ${r.open}` : ''}`, (e.found ? 'Found in the test: ' : '') + e.when, e.then];
  if (real) row.push({ works: `✅ ${e.got} (${e.proof})`, wrong: `❌ ${e.got} (${e.proof})`, skipped: `Not checked: ${e.skip}`, built: 'Built, not checked yet', later: 'Not built yet' }[e.state], i ? '' : r.code.map((c) => `\`${c}\``).join('<br>') || '—');
  words.push(`| ${row.map(cell).join(' | ')} |`);
});
if (not.length) words.push('', `We will not build: ${not.join(', ')}.`);

const out = opt('out') || src.replace(/\.json$/, '') + '.svg';
writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${full} ${height}" width="${full}" height="${height}" role="img"><title>${esc(map.title)}. ${esc(title)}</title><style>${css}</style>
<rect class="bg" width="${full}" height="${height}"/>${text(EDGE + 4, 30, `${map.title}: the rules`, 't', ' style="font-size:18px"')}
<rect class="lane" x="${EDGE}" y="${top}" width="${full - EDGE * 2}" height="${n(bottom - top)}" rx="12"/>
${svg.join('\n')}\n</svg>\n`);
console.log(words.join('\n'));
for (const note of notes) console.log(`\nNote: ${note}`);
console.log(`\nPicture: ${out}`);
