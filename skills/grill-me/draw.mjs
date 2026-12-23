/**
 * What map.mjs and rules.mjs share: the colours, the text width, and the check for code
 * words. Both pictures must look the same, so the developer has to learn only one style.
 */
import { readFileSync } from 'node:fs';

// ---------------------------------------------------------------- input
export const argv = process.argv.slice(2);
export const opt = (name) => { const i = argv.indexOf('--' + name); return i < 0 ? null : argv[i + 1] ?? ''; };

/** Read the JSON file that the command names, or stop with the usage text. */
export function input(usage) {
  const src = argv[0];
  if (!src || src.startsWith('--')) { console.error(`Usage: ${usage}`); process.exit(1); }
  try { return [src, JSON.parse(readFileSync(src, 'utf8'))]; } catch (e) { return stop([`Cannot read ${src}: ${e.message}`]); }
}

/** Print every problem and stop. Nothing is written. */
export function stop(list, what = 'map') {
  console.error(`The ${what} ${what.endsWith('s') ? 'have' : 'has'} ${list.length} problem${list.length === 1 ? '' : 's'}. No picture was written.`);
  for (const p of list) console.error('- ' + p);
  process.exit(1);
}

// ---------------------------------------------------------------- words
/** Width of a text in pixels. An estimate for system fonts, a little too wide on purpose. */
export function width(text, size, bold = false) {
  let em = 0;
  for (const ch of String(text)) {
    if (/[ijlI.,:;'|!()\[\]]/.test(ch)) em += 0.29;
    else if (/[ftr\-/" ]/.test(ch)) em += 0.36;
    else if (/[mwMW@%—→]/.test(ch)) em += 0.88;
    else if (/[A-Z0-9+=−&?]/.test(ch)) em += 0.65;
    else em += 0.55;
  }
  return em * size * (bold ? 1.05 : 1);
}

/** Words that only a programmer knows. Names of real products go in "allow". */
export function codeWord(text, allow = []) {
  let t = String(text).replace(/"[^"]*"|“[^”]*”/g, '').replace(/\d+\/\d+(\/\d+)?/g, '');   // quoted text and dates are fine
  for (const name of allow) t = t.split(name).join('');
  const hit = t.match(/\w+_\w+|\w*[a-z][A-Z]\w*|\w+\(\)|\S*::\S*|\S*->\S*|\S+\.(?:php|js|ts|vue|py|rb|go|sql|json)\b|\/\w+\/\S*|\?\w+=\S*/);
  return hit && hit[0];
}

// ---------------------------------------------------------------- picture
const DARK = `
.bg{fill:#1a1a1a}.lane{stroke:#3a3a38}.t{fill:#f1f0ec}.m{fill:#b4b3ad}
.new rect,.new.key{fill:#085041;stroke:#5dcaa5}.new .t{fill:#9fe1cb}.new .m{fill:#5dcaa5}
.changed rect,.changed.key{fill:#0c447c;stroke:#85b7eb}.changed .t{fill:#cfe3f8}.changed .m{fill:#9cc6f0}
.same rect,.same.key{fill:#444441;stroke:#a3a29b}.same .t{fill:#e3e2dc}.same .m{fill:#bcbbb4}
.other rect,.other.key{fill:none;stroke:#77766f}
.stop rect,.stop.key{fill:#712b13;stroke:#f0997b}.stop .t{fill:#f7cdbd}.stop .m{fill:#f0997b}
.line{stroke:#98978f}.head{stroke:#98978f}.bad{stroke:#e0653a}.go{stroke:#f1f0ec}
.now rect{stroke:#fff}.pill{fill:#fff}.pt{fill:#1a1a1a}.c{fill:#1a1a1a;stroke:#b4b3ad}.ct{fill:#f1f0ec}.c.on{fill:#5dcaa5;stroke:#5dcaa5}.ct.on{fill:#04342c}.c.cur{fill:#fff;stroke:#fff}.ct.cur{fill:#1a1a1a}`;
const LIGHT = `
.bg{fill:#fff}.lane{stroke:#dcdbd5}.t{fill:#1f1f1d}.m{fill:#5a5953}
.new rect,.new.key{fill:#dcf5ea;stroke:#1d9e75}.new .t{fill:#04342c}.new .m{fill:#0b5c49}
.changed rect,.changed.key{fill:#e0eefb;stroke:#378add}.changed .t{fill:#042c53}.changed .m{fill:#134f8c}
.same rect,.same.key{fill:#eeede8;stroke:#8d8c85}.same .t{fill:#2c2c2a}.same .m{fill:#55544e}
.other rect,.other.key{fill:none;stroke:#8d8c85}
.stop rect,.stop.key{fill:#fbe8df;stroke:#d85a30}.stop .t{fill:#4a1b0c}.stop .m{fill:#8a3417}
.line{stroke:#7b7a73}.head{stroke:#7b7a73}.bad{stroke:#d0502a}.go{stroke:#1f1f1d}
.now rect{stroke:#1f1f1d}.pill{fill:#1f1f1d}.pt{fill:#fff}.c{fill:#fff;stroke:#7b7a73}.ct{fill:#1f1f1d}.c.on{fill:#1d9e75;stroke:#1d9e75}.ct.on{fill:#fff}.c.cur{fill:#1f1f1d;stroke:#1f1f1d}.ct.cur{fill:#fff}`;
const BASE = `
text{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif;font-size:12px}
.t{font-size:14px;font-weight:600}.lane{fill:none}.box rect{stroke-width:1.2}.other rect,.other.key{stroke-dasharray:5 4}
.now rect{stroke-width:2.6}.later{opacity:.5}.line,.head{fill:none;stroke-width:1.4;stroke-linecap:round;stroke-linejoin:round}
.head{stroke-width:1.6}.line.bad{stroke-dasharray:5 4}.go{stroke-width:2.2}.pt{font-size:11px;font-weight:700}.ct{font-size:10.5px;font-weight:700}`;

/** The style sheet. Without a theme, the picture follows the viewer. */
export const styles = (theme) => theme === 'dark' ? BASE + DARK : theme === 'light' ? BASE + LIGHT : `${BASE}${LIGHT}\n@media (prefers-color-scheme:dark){${DARK}\n}`;
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const n = (v) => Math.round(v * 10) / 10;
export const text = (x, yy, s, cls, extra = '') => `<text x="${n(x)}" y="${n(yy)}" class="${cls}"${extra}>${esc(s)}</text>`;
