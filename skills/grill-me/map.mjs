#!/usr/bin/env node
/**
 * Draw the map of a change: who does what, what is new, and what each commit built.
 *
 *   node map.mjs docs/map/<slug>.json                the whole change
 *   node map.mjs docs/map/<slug>.json --commit 2     the same picture after commit 2
 *   node map.mjs docs/map/<slug>.json --commit 3,4   after commits 3 and 4 together
 *
 *   --out <file>          where to write the picture (default: next to the JSON file)
 *   --theme dark|light    use one theme (default: follow the viewer)
 *
 * map.md explains the JSON file. The script refuses a map that is hard to read, and says
 * what to change. It has no dependencies. Node 18+.
 */
import { writeFileSync } from 'node:fs';
import { opt, input, stop, width, codeWord, styles, esc, n, text } from './draw.mjs';

const W = 172, H = 72, GX = 40, GY = 46;       // box size, and the space between boxes
const PAD = 24, EDGE = 16, HEAD = 44, FOOT = 24, TOP = 66;
const MAX = { boxes: 16, cols: 4, lanes: 5, label: 18 };
const KINDS = {
  new: 'New', changed: 'Changed', same: 'Already there',
  other: 'Another team or system', stop: 'Refused or failed', note: null,
};
const BUILT = new Set(['new', 'changed', 'stop']);

// ---------------------------------------------------------------- input
const [src, map] = input('node map.mjs docs/map/<slug>.json [--commit <id>] [--out <file>] [--theme dark|light]');
const commitId = opt('commit');
const theme = opt('theme');
const lanes = map.lanes ?? [], boxes = map.boxes ?? [], arrows = map.arrows ?? [], commits = map.commits ?? [];
const problems = [];
const byId = new Map();
const order = commits.map((c) => String(c.id));
const chosen = commitId === null ? [] : commitId.split(',').map((c) => c.trim());
const current = chosen.map((c) => order.indexOf(c));
const now = current.length ? Math.max(...current) : -1;       // the last commit on this picture

// ---------------------------------------------------------------- simple words
function checkText(where, text, size, bold, max) {
  if (width(text, size, bold) > max) problems.push(`${where}: "${text}" is too long. Use about ${Math.floor(max / (size * 0.56))} letters.`);
  const code = codeWord(text, map.allow);
  if (code) problems.push(`${where}: "${code}" is a code word. Say what it does for a person. (A product name can go in "allow".)`);
}

// ---------------------------------------------------------------- checks
if (!map.title) problems.push('The map has no "title".');
if (!lanes.length) problems.push('The map has no "lanes". A lane is a place: a page, your server, another company.');
if (lanes.length > MAX.lanes) problems.push(`${lanes.length} lanes are too many. Use ${MAX.lanes} or fewer.`);
if (boxes.length > MAX.boxes) problems.push(`${boxes.length} boxes are too many to understand. Join small steps until you have ${MAX.boxes} or fewer.`);
chosen.forEach((c, i) => { if (current[i] < 0) problems.push(`There is no commit "${c}" in "commits". It has: ${order.join(', ') || 'none'}.`); });

const cells = new Map();
for (const b of boxes) {
  const where = `Box "${b.id ?? b.title}"`;
  if (!b.id || byId.has(b.id)) problems.push(`${where}: it needs its own "id".`);
  byId.set(b.id, b);
  b.text = [b.text ?? []].flat();
  b.commits = (b.commits ?? []).map(String);
  if (!(b.kind in KINDS)) problems.push(`${where}: kind "${b.kind}" does not exist. Use: ${Object.keys(KINDS).join(', ')}.`);
  if (!lanes.some((l) => l.id === b.lane)) problems.push(`${where}: lane "${b.lane}" does not exist.`);
  if (!(Number.isInteger(b.row) && b.row > 0 && Number.isInteger(b.col) && b.col > 0 && b.col <= MAX.cols)) problems.push(`${where}: "row" starts at 1, and "col" is 1 to ${MAX.cols}.`);
  const cell = `${b.lane}/${b.row}/${b.col}`;
  if (cells.has(cell)) problems.push(`${where}: it is in the same place as "${cells.get(cell)}".`);
  cells.set(cell, b.id);
  checkText(where, b.title ?? '', 14, true, W - 24);
  if (!b.title) problems.push(`${where}: it has no "title".`);
  if (b.text.length > 2) problems.push(`${where}: use 2 lines of text or fewer.`);
  for (const line of b.text) checkText(where, line, 12, false, W - 24);
  for (const c of b.commits) if (!order.includes(c)) problems.push(`${where}: commit "${c}" is not in "commits".`);
  if (BUILT.has(b.kind)) {
    if (commits.length && !b.commits.length) problems.push(`${where}: no commit builds it. Add "commits", or change its kind.`);
    if (!arrows.some((a) => a.from === b.id || a.to === b.id)) problems.push(`${where}: no arrow goes to it or from it.`);
  }
}
for (const c of commits) {
  if (!boxes.some((b) => b.commits.includes(String(c.id)))) problems.push(`Commit "${c.id}" is on no box. The developer cannot see what it does.`);
  if (!c.title) problems.push(`Commit "${c.id}" has no "title".`);
}
for (const l of lanes) {
  if (!boxes.some((b) => b.lane === l.id)) problems.push(`Lane "${l.id}" is empty.`);
  checkText(`Lane "${l.id}"`, l.title ?? '', 15, true, 260);
}
for (const a of arrows) {
  const where = `Arrow "${a.from}" → "${a.to}"`;
  for (const end of [a.from, a.to]) if (!byId.has(end)) problems.push(`${where}: box "${end}" does not exist.`);
  if (a.from === a.to) problems.push(`${where}: it goes to its own box.`);
  if (a.label) checkText(where, a.label, 12, false, MAX.label * 7);
}
if (problems.length) stop(problems);

// ---------------------------------------------------------------- places
const cols = Math.max(...boxes.map((b) => b.col));
const full = EDGE * 2 + PAD * 2 + cols * W + (cols - 1) * GX;
let y = TOP;
for (const l of lanes) {
  const rows = Math.max(...boxes.filter((b) => b.lane === l.id).map((b) => b.row));
  l.y = y;
  l.h = HEAD + rows * H + (rows - 1) * GY + FOOT;
  l.name = { x: EDGE + PAD, y: y + 10, w: width(l.title, 15, true) + 4, h: 22 };
  l.words = [l.name];
  if (l.text) l.words.push({ x: l.name.x + l.name.w + 10, y: y + 10, w: width(l.text, 12) + 8, h: 22 });
  y += l.h;
}
const bottom = y;
for (const b of boxes) {
  const l = lanes.find((x) => x.id === b.lane);
  b.x = EDGE + PAD + (b.col - 1) * (W + GX);
  b.y = l.y + HEAD + (b.row - 1) * (H + GY);
  b.cx = b.x + W / 2;
  b.cy = b.y + H / 2;
}

// ---------------------------------------------------------------- arrows
const hits = (p, q, r, gap = 0) =>
  Math.max(p.x, q.x) > r.x - gap && Math.min(p.x, q.x) < r.x + r.w + gap &&
  Math.max(p.y, q.y) > r.y - gap && Math.min(p.y, q.y) < r.y + r.h + gap;
const pairs = (path) => path.slice(1).map((q, i) => [path[i], q]);
const rect = (b) => ({ x: b.x, y: b.y, w: W, h: H });
const TIP = 3;

/** Every reasonable way to go from box s to box t. */
function routes(s, t) {
  const out = [], off = [0, 44, -44], side = [0, 16, -16];
  const add = (...p) => out.push(p.filter((q, i) => !i || q.x !== p[i - 1].x || q.y !== p[i - 1].y));
  const edge = (b, dir, o) =>
    dir === 'up' ? { x: b.cx + o, y: b.y } : dir === 'down' ? { x: b.cx + o, y: b.y + H }
      : dir === 'left' ? { x: b.x, y: b.cy + o } : { x: b.x + W, y: b.cy + o };
  const tip = (b, dir, o) => {
    const p = edge(b, dir, o);
    return { x: p.x + (dir === 'left' ? -TIP : dir === 'right' ? TIP : 0), y: p.y + (dir === 'up' ? -TIP : dir === 'down' ? TIP : 0) };
  };
  if (s.col === t.col) for (const o of off) add(edge(s, t.y > s.y ? 'down' : 'up', o), tip(t, t.y > s.y ? 'up' : 'down', o));
  if (s.y === t.y) for (const o of side) add(edge(s, t.x > s.x ? 'right' : 'left', o), tip(t, t.x > s.x ? 'left' : 'right', o));
  for (const ds of ['up', 'down']) for (const dt of ['up', 'down']) for (const os of off) for (const ot of off) for (const g of [14, 22, 30]) {
    for (const mid of [ds === 'up' ? s.y - g : s.y + H + g, dt === 'up' ? t.y - g : t.y + H + g]) {
      if (ds === 'up' ? mid >= s.y : mid <= s.y + H) continue;
      if (dt === 'up' ? mid >= t.y - 8 : mid <= t.y + H + 8) continue;
      const a = edge(s, ds, os), z = tip(t, dt, ot);
      add(a, { x: a.x, y: mid }, { x: z.x, y: mid }, z);
    }
  }
  for (const ds of ['left', 'right']) for (const os of side) {
    const a = edge(s, ds, os);
    for (const dt of ['left', 'right']) for (const ot of side) for (const g of [14, 20, 26]) {
      const z = tip(t, dt, ot);
      for (const mid of [a.x + (ds === 'right' ? g : -g), z.x + (dt === 'right' ? g : -g)]) {
        if (ds === 'right' ? mid <= a.x : mid >= a.x) continue;
        if (dt === 'right' ? mid <= z.x + 8 : mid >= z.x - 8) continue;
        add(a, { x: mid, y: a.y }, { x: mid, y: z.y }, z);
      }
    }
    for (const dt of ['up', 'down']) for (const ot of off) {
      const z = tip(t, dt, ot);
      if (ds === 'right' ? z.x <= a.x + 8 : z.x >= a.x - 8) continue;
      if (dt === 'up' ? a.y >= z.y - 8 : a.y <= z.y + 8) continue;
      add(a, { x: z.x, y: a.y }, z);
    }
  }
  for (const ds of ['up', 'down']) for (const os of off) for (const dt of ['left', 'right']) for (const ot of side) {
    const a = edge(s, ds, os), z = tip(t, dt, ot);
    if (ds === 'up' ? z.y >= a.y - 8 : z.y <= a.y + 8) continue;
    if (dt === 'left' ? a.x >= z.x - 8 : a.x <= z.x + 8) continue;
    add(a, { x: a.x, y: z.y }, z);
  }
  return out;
}

const drawn = [], placed = [];

/** A free place for the label next to one of the lines of a path, or undefined. */
function spotFor(label, path) {
  const w = width(label, 12) + 2, spots = [];
  for (const [p, q] of pairs(path)) {
    const len = Math.abs(p.x - q.x) + Math.abs(p.y - q.y);
    for (const part of [0.5, 0.35, 0.65, 0.2, 0.8]) {
      const x = p.x + (q.x - p.x) * part, yy = p.y + (q.y - p.y) * part;
      if (p.x === q.x) spots.push([len, { x: x + 7, y: yy - 8, w, h: 16 }], [len - 1, { x: x - 7 - w, y: yy - 8, w, h: 16 }]);
      else spots.push([len, { x: x - w / 2, y: yy - 19, w, h: 16 }], [len - 1, { x: x - w / 2, y: yy + 3, w, h: 16 }]);
    }
  }
  const lines = [...drawn.flatMap((d) => pairs(d.path)), ...pairs(path)];
  const taken = [...boxes.map(rect), ...lanes.flatMap((l) => l.words), ...placed];
  return spots.sort((m, n) => n[0] - m[0]).map((m) => m[1]).find((r) => {
    const p = { x: r.x, y: r.y }, q = { x: r.x + r.w, y: r.y + r.h };
    return r.x > EDGE + 4 && q.x < full - EDGE - 4 && !taken.some((o) => hits(p, q, o, 1)) &&
      !lanes.some((l) => l.y > r.y - 1 && l.y < q.y + 1) && !lines.some(([u, v]) => hits(u, v, r, 1));
  });
}

function cost(path, s, t, label) {
  let c = (path.length - 2) * 14;
  for (const [p, q] of pairs(path)) {
    const level = p.y === q.y;
    c += (Math.abs(p.x - q.x) + Math.abs(p.y - q.y)) * 0.06;
    for (const b of boxes) if (hits(p, q, rect(b), b === s || b === t ? -1 : 5)) c += 1000;
    for (const l of lanes) {
      for (const word of l.words) if (hits(p, q, word, 2)) c += 40;
      if (level && Math.abs(p.y - l.y) < 5) c += 30;
    }
    for (const word of placed) if (hits(p, q, word, 1)) c += 120;
    if (Math.min(p.x, q.x) < EDGE + 5 || Math.max(p.x, q.x) > full - EDGE - 5) c += 1000;
    for (const other of drawn) for (const [u, v] of pairs(other.path)) {
      const flat = u.y === v.y;
      if (level === flat) {
        const close = level ? Math.abs(p.y - u.y) < 7 : Math.abs(p.x - u.x) < 7;
        const share = level
          ? Math.min(Math.max(p.x, q.x), Math.max(u.x, v.x)) - Math.max(Math.min(p.x, q.x), Math.min(u.x, v.x))
          : Math.min(Math.max(p.y, q.y), Math.max(u.y, v.y)) - Math.max(Math.min(p.y, q.y), Math.min(u.y, v.y));
        if (close && share > 0) c += 80;
      } else if (hits(p, q, { x: Math.min(u.x, v.x), y: Math.min(u.y, v.y), w: Math.abs(u.x - v.x), h: Math.abs(u.y - v.y) }, 0.5)) c += 24;
    }
  }
  if (label && c < 1000 && !spotFor(label, path)) c += 200;
  return c + Math.abs(path[0].x - s.cx) * 0.05 * (path[0].y === s.y || path[0].y === s.y + H ? 1 : 0);
}
const straight = (a) => { const s = byId.get(a.from), t = byId.get(a.to); return s.col === t.col || s.y === t.y ? 0 : 1; };
const far = (a) => { const s = byId.get(a.from), t = byId.get(a.to); return Math.abs(s.cx - t.cx) + Math.abs(s.cy - t.cy); };
for (const a of [...arrows].sort((p, q) => straight(p) - straight(q) || far(p) - far(q))) {
  const s = byId.get(a.from), t = byId.get(a.to);
  let best = null;
  for (const path of routes(s, t)) {
    const c = cost(path, s, t, a.label);
    if (!best || c < best.c) best = { c, path };
  }
  if (!best || best.c >= 1000) problems.push(`Arrow "${a.from}" → "${a.to}": another box is in the way. Move one of the boxes.`);
  else {
    const spot = a.label && spotFor(a.label, best.path);
    if (a.label && !spot) problems.push(`Arrow "${a.from}" → "${a.to}": there is no space for "${a.label}". Make it shorter, remove it, or put the boxes above each other.`);
    if (spot) placed.push(spot);
    drawn.push({ ...a, path: best.path, s, t, spot });
  }
}

if (problems.length) stop(problems);

// ---------------------------------------------------------------- what is built at this commit
const at = (id) => order.indexOf(id);
const isFix = (id) => /^F\d+$/i.test(id);                     // a repair after /verify-me, not in the first plan
const planned = order.filter((c) => !isFix(c));
if (now >= 0) for (const b of boxes) b.commits = b.commits.filter((c) => at(c) <= now || !isFix(c));
function state(b) {
  if (now < 0 || !BUILT.has(b.kind)) return 'ready';
  if (b.commits.some((c) => current.includes(at(c)))) return 'now';
  return b.commits.some((c) => at(c) < now) ? 'ready' : 'later';
}
for (const b of boxes) b.state = state(b);
for (const a of drawn) a.state = a.s.state === 'later' || a.t.state === 'later' ? 'later' : a.s.state === 'now' || a.t.state === 'now' ? 'now' : 'ready';

// ---------------------------------------------------------------- picture
const heading = now < 0 ? 'The whole change'
  : chosen.length > 1 ? `After ${chosen.every(isFix) ? 'fixes' : 'commits'} ${chosen.join(', ')} (${planned.filter((c) => at(c) <= now).length} of ${planned.length} commits are built)`
    : isFix(chosen[0]) ? `After fix ${chosen[0]}: ${commits[now].title}`
      : `After commit ${chosen[0]}${chosen[0] === String(planned.indexOf(chosen[0]) + 1) ? '' : `, step ${planned.indexOf(chosen[0]) + 1}`} of ${planned.length}: ${commits[now].title}`;

const svg = [];
svg.push(`<rect class="bg" width="${full}" height="__H__"/>`);
svg.push(text(EDGE + 4, 30, map.title, 't', ' style="font-size:18px"'), text(EDGE + 4, 51, heading, 'm', ' style="font-size:13px"'));
svg.push(`<rect class="lane" x="${EDGE}" y="${TOP}" width="${full - EDGE * 2}" height="${bottom - TOP}" rx="12"/>`);
for (const l of lanes.slice(1)) svg.push(`<line class="lane" x1="${EDGE}" y1="${l.y}" x2="${full - EDGE}" y2="${l.y}"/>`);
for (const a of [...drawn].sort((p) => (p.state === 'now' ? 1 : -1))) {
  const last = a.path.at(-1), prev = a.path.at(-2), dx = Math.sign(last.x - prev.x), dy = Math.sign(last.y - prev.y), k = 6;
  const cls = (a.t.kind === 'stop' ? ' bad' : '') + (a.state === 'now' ? ' go' : '');
  const colour = a.t.kind === 'stop' ? ' bad' : a.state === 'now' ? ' go' : '';
  const wing = (s) => `${n(last.x - dx * k + dy * k * s)} ${n(last.y - dy * k + dx * k * s)}`;
  svg.push(`<g${a.state === 'later' ? ' class="later"' : ''}><path class="line${a.t.kind === 'stop' ? ' bad' : cls}" d="M${a.path.map((p) => `${n(p.x)} ${n(p.y)}`).join('L')}"/>` +
    `<path class="head${colour}" d="M${wing(1)}L${n(last.x)} ${n(last.y)}L${wing(-1)}"/>` +
    (a.spot ? text(a.spot.x + 1, a.spot.y + 12, a.label, 'm') : '') + '</g>');
}
for (const l of lanes) {
  for (const w of l.words) if (drawn.some((a) => pairs(a.path).some(([p, q]) => hits(p, q, w)))) svg.push(`<rect class="bg" x="${n(w.x - 2)}" y="${w.y}" width="${n(w.w)}" height="${w.h}"/>`);
  svg.push(text(l.name.x, l.y + 27, l.title, 't', ' style="font-size:15px"'));
  if (l.text) svg.push(text(l.name.x + l.name.w + 14, l.y + 27, l.text, 'm'));
}
for (const b of boxes) {
  const g = [`<g class="box ${b.kind}${b.state === 'now' ? ' now' : ''}${b.state === 'later' ? ' later' : ''}">`];
  if (b.kind !== 'note') g.push(`<rect x="${b.x}" y="${b.y}" width="${W}" height="${H}" rx="7"/>`);
  g.push(text(b.x + 12, b.y + 24, b.title, 't'));
  b.text.forEach((line, i) => g.push(text(b.x + 12, b.y + 43 + i * 17, line, 'm')));
  g.push('</g>');
  if (b.state === 'now') g.push(`<rect class="pill" x="${b.x + 10}" y="${b.y - 9}" width="34" height="17" rx="8.5"/>`, text(b.x + 27, b.y + 3.5, 'now', 'pt', ' text-anchor="middle"'));
  [...b.commits].reverse().forEach((c, i) => {
    const w = Math.max(18, width(c, 10.5, true) + 9), x = b.x + W - 14 - i * (w + 3);
    const cls = now < 0 ? '' : current.includes(at(c)) ? ' cur' : at(c) < now ? ' on' : '';
    g.push(`<g${b.state === 'later' ? ' class="later"' : ''}><rect class="c${cls}" x="${n(x - w / 2)}" y="${b.y - 9}" width="${n(w)}" height="18" rx="9"/>${text(x, b.y + 3.8, c, 'ct' + cls, ' text-anchor="middle"')}</g>`);
  });
  svg.push(g.join(''));
}
// legend: only what the picture uses
const names = { ...KINDS, ...(map.legend ?? {}) };
const keys = Object.keys(KINDS).filter((k) => KINDS[k] && boxes.some((b) => b.kind === k))
  .map((k) => [`<rect class="${k} key" x="X" y="Y" width="16" height="12" rx="3" stroke-width="1.2"/>`, names[k]]);
if (commits.length) keys.push([`<rect class="c" x="X" y="Y" width="16" height="12" rx="6"/>`, now < 0 ? 'Number of the commit that builds it' : 'Commit number']);
if (now >= 0) keys.push([`<rect class="pill" x="X" y="Y" width="16" height="12" rx="6"/>`, 'Built now'], [`<rect class="new key" opacity=".5" x="X" y="Y" width="16" height="12" rx="3"/>`, 'Pale: not built yet']);
let kx = EDGE + 8, ky = bottom + 20;
for (const [shape, name] of keys) {
  const w = 24 + width(name, 12) + 22;
  if (kx + w > full - EDGE) { kx = EDGE + 8; ky += 24; }
  svg.push(shape.replace('X', n(kx)).replace('Y', ky), text(kx + 24, ky + 10.5, name, 'm'));
  kx += w;
}
const height = ky + 30;

// ---------------------------------------------------------------- the same map in words
const list = (bs) => bs.map((b) => b.title).join(', ') || 'none';
const mine = boxes.filter((b) => BUILT.has(b.kind));
const words = [`${map.title}. ${heading}.`];
if (now < 0) {
  for (const l of lanes) {
    words.push(`${l.title}:`);
    for (const b of boxes.filter((x) => x.lane === l.id).sort((p, q) => p.row - q.row || p.col - q.col)) {
      const kind = KINDS[b.kind] ? ` [${names[b.kind]}${b.commits.length ? `, commit ${b.commits.join(' and ')}` : ''}]` : '';
      const to = arrows.filter((a) => a.from === b.id).map((a) => byId.get(a.to).title + (a.label ? ` (${a.label})` : ''));
      words.push(`  - ${b.title}: ${b.text.join(' ')}${kind}${to.length ? ` → ${to.join(', ')}` : ''}`);
    }
  }
} else {
  const both = mine.filter((b) => b.state !== 'later' && b.commits.some((c) => at(c) > now));
  words.push(`Built now: ${list(mine.filter((b) => b.state === 'now'))}`);
  words.push(`Built before: ${list(mine.filter((b) => b.state === 'ready'))}`);
  words.push(`Not built yet: ${list(mine.filter((b) => b.state === 'later'))}`);
  if (both.length) words.push(`Not complete, a later commit adds more: ${list(both)}`);
}

const out = opt('out') || src.replace(/\.json$/, '') + (now < 0 ? '' : `-commit-${chosen.join('-')}`) + '.svg';
writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${full} ${height}" width="${full}" height="${height}" role="img"><title>${esc(map.title)}. ${esc(heading)}</title><desc>${esc(words.slice(1).join(' '))}</desc><style>${styles(theme)}</style>\n${svg.join('\n').replace('__H__', height)}\n</svg>\n`);
console.log(words.join('\n'));
console.log(`\nPicture: ${out}`);
