import { KINDS } from './foods.js';

export const FOOTNOTE =
  'The FDA can act on a food once it averages this many. These levels are not averages: real averages are much lower, and at these levels the FDA sees no inherent hazard to health.';
const amount = ({ food, servings }) => (servings > 1 ? `${food.name} x${servings}` : food.name);
export const grams = (rows) => Math.round(rows.reduce((n, r) => n + r.food.grams * r.servings, 0));
export const kindName = (kind, n) => {
  const w = KINDS[kind][n === 1 ? 'one' : 'many'];
  return w[0].toUpperCase() + w.slice(1);
};

/** The label as a picture, for sharing. Returns its height. */
export function drawLabel(c, x, y, w, { rows, kinds, total }, dry = false) {
  const k = w / 400,
    pad = 14 * k,
    left = x + pad,
    right = x + w - pad;
  let at = y + pad;
  const font = (weight, size) => {
    c.font = `${weight} ${size * k}px Archivo, Arial, sans-serif`;
  };
  const text = (s, px, py, align = 'left') => {
    if (dry) return;
    c.textAlign = align;
    c.fillText(s, px, py);
  };
  const rule = (h) => {
    if (!dry) c.fillRect(left, at, right - left, h * k);
    at += h * k;
  };
  c.textBaseline = 'alphabetic';
  c.fillStyle = '#000';
  font(900, 64);
  // Stretch the title to the full width, like the real one.
  const title = 'Bug Facts',
    wide = c.measureText(title).width,
    fit = (right - left) / wide;
  font(900, 64 * fit);
  at += 50 * k * fit;
  text(title, left - 3 * k, at);
  at += 19 * k;
  rule(1);
  font(400, 17);
  at += 21 * k;
  text(`${rows.length} ${rows.length === 1 ? 'food' : 'foods'} on the plate`, left, at);
  font(800, 17);
  at += 21 * k;
  text('Serving size', left, at);
  text(`1 dinner (${grams(rows)}g)`, right, at, 'right');
  at += 9 * k;
  rule(11);
  font(800, 13);
  at += 18 * k;
  text('Amount at FDA action levels*', left, at);
  font(900, 34);
  at += 36 * k;
  text('Bug bits', left, at);
  font(900, 48);
  text(`${total}+`, right, at + 2 * k, 'right');
  at += 12 * k;
  rule(6);
  const row = (name, value, bold, inset = 0) => {
    at += 20 * k;
    font(bold ? 800 : 400, 16);
    text(name, left + inset * k, at);
    font(bold ? 800 : 400, 16);
    text(value, right, at, 'right');
    at += 7 * k;
    rule(1);
  };
  for (const r of rows) row(amount(r), String(r.count), true);
  at += 5 * k;
  rule(5);
  for (const [kind, n] of Object.entries(kinds).sort((a, b) => b[1] - a[1])) row(kindName(kind, n), String(n), false);
  at += 5 * k;
  rule(3);
  font(400, 11.5);
  let line = '';
  for (const word of `* ${FOOTNOTE}`.split(' ')) {
    if (c.measureText(line + word).width > right - left) {
      at += 15 * k;
      text(line, left, at);
      line = '';
    }
    line += word + ' ';
  }
  at += 15 * k;
  text(line, left, at);
  return at + pad - y;
}
