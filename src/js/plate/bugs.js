import { dice, lit, TAU } from './kit.js';

// Drawn much larger than life. s is the length of the piece in pixels.
const ink = ['#2a1a12', '#3c2416', '#1d1512', '#553016'];
const line = (c, pts, w, color) => {
  c.beginPath();
  c.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
  c.lineWidth = w;
  c.strokeStyle = color;
  c.stroke();
};

const pieces = {
  leg(c, s, d) {
    const k = d.pick(ink);
    line(c, [-s * 0.5, s * 0.12, -s * 0.08, -s * 0.2, s * 0.26, s * 0.14], s * 0.12, k);
    line(c, [s * 0.26, s * 0.14, s * 0.46, s * 0.1, s * 0.54, s * 0.2], s * 0.055, k);
    line(c, [s * 0.02, -s * 0.11, s * 0.08, -s * 0.22], s * 0.04, k);
  },
  antenna(c, s, d) {
    const k = d.pick(ink);
    c.beginPath();
    c.moveTo(-s * 0.5, s * 0.1);
    c.quadraticCurveTo(-s * 0.1, -s * 0.36, s * 0.5, -s * 0.08);
    c.lineWidth = s * 0.055;
    c.strokeStyle = k;
    c.stroke();
    c.fillStyle = k;
    for (const [x, y] of [
      [-0.24, -0.09],
      [0.02, -0.17],
      [0.27, -0.14],
      [0.5, -0.08],
    ]) {
      c.beginPath();
      c.arc(x * s, y * s, s * 0.06, 0, TAU);
      c.fill();
    }
  },
  wing(c, s, d) {
    c.beginPath();
    c.moveTo(-s * 0.5, 0);
    c.bezierCurveTo(-s * 0.1, -s * 0.42, s * 0.5, -s * 0.34, s * 0.52, 0);
    c.lineTo(s * 0.36, s * 0.1);
    c.lineTo(s * 0.24, s * 0.05);
    c.bezierCurveTo(0, s * 0.24, -s * 0.3, s * 0.12, -s * 0.5, 0);
    c.fillStyle = 'rgb(205 190 160 / .72)';
    c.fill();
    c.lineWidth = s * 0.03;
    c.strokeStyle = '#5b3d22';
    c.stroke();
    for (const v of [-0.17, -0.05, 0.06]) line(c, [-s * 0.45, 0, s * 0.34, v * s], s * 0.02, 'rgb(91 61 34 / .7)');
  },
  shell(c, s, d) {
    c.beginPath();
    c.moveTo(-s * 0.42, -s * 0.05);
    c.bezierCurveTo(-s * 0.3, -s * 0.42, s * 0.36, -s * 0.36, s * 0.44, 0);
    c.lineTo(s * 0.18, s * 0.05);
    c.lineTo(s * 0.06, s * 0.2);
    c.lineTo(-s * 0.14, s * 0.1);
    c.closePath();
    const g = c.createLinearGradient(0, -s * 0.35, 0, s * 0.2);
    const [a, b] = d.pick([
      ['#a4541c', '#4a200a'],
      ['#5a3a24', '#1d100a'],
      ['#3e3a35', '#0f0d0c'],
    ]);
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    c.fillStyle = g;
    c.fill();
    c.beginPath();
    c.ellipse(-s * 0.02, -s * 0.2, s * 0.2, s * 0.035, 0.05, 0, TAU);
    c.fillStyle = 'rgb(255 235 210 / .6)';
    c.fill();
  },
  egg(c, s) {
    c.lineWidth = s * 0.05;
    c.strokeStyle = '#d8cfb4';
    c.beginPath();
    c.moveTo(s * 0.26, -s * 0.05);
    c.quadraticCurveTo(s * 0.45, -s * 0.12, s * 0.6, -s * 0.28);
    c.moveTo(s * 0.26, s * 0.05);
    c.quadraticCurveTo(s * 0.45, s * 0.12, s * 0.6, s * 0.28);
    c.stroke();
    c.beginPath();
    c.ellipse(0, 0, s * 0.4, s * 0.17, 0, 0, TAU);
    c.fillStyle = '#fffdf2';
    c.fill();
    c.lineWidth = s * 0.035;
    c.strokeStyle = '#a99a72';
    c.stroke();
  },
  maggot(c, s) {
    for (let i = 0; i < 8; i++) {
      const t = i / 7,
        x = (t - 0.5) * s,
        y = Math.sin(t * 3) * -s * 0.14,
        r = s * (0.07 + 0.1 * Math.sin(Math.min(1, t * 1.25 + 0.12) * Math.PI * 0.62));
      c.beginPath();
      c.arc(x, y, r, 0, TAU);
      c.fillStyle = lit(c, x, y, r, '#fffbe6', '#efe0b0', '#b99c5f');
      c.fill();
      c.lineWidth = s * 0.012;
      c.strokeStyle = 'rgb(120 92 40 / .55)';
      c.stroke();
    }
    c.beginPath();
    c.arc(-s * 0.54, 0, s * 0.03, 0, TAU);
    c.fillStyle = '#2a1a12';
    c.fill();
  },
  aphid(c, s, d) {
    const [a, b, e] = d.pick([
      ['#cfe87c', '#8fb93c', '#55781c'],
      ['#e8dc7c', '#bfa53c', '#7d6518'],
      ['#8a7f73', '#4d443b', '#241e19'],
    ]);
    for (const k of [-1, 1])
      for (const x of [-0.14, 0.02, 0.18]) line(c, [x * s, 0, (x + (x - 0.02) * 0.9) * s, k * s * 0.3, (x + (x - 0.02) * 1.6) * s, k * s * 0.4], s * 0.04, e);
    line(c, [-s * 0.3, -s * 0.05, -s * 0.55, -s * 0.26], s * 0.03, e);
    line(c, [-s * 0.3, s * 0.05, -s * 0.55, s * 0.26], s * 0.03, e);
    c.beginPath();
    c.moveTo(-s * 0.36, 0);
    c.bezierCurveTo(-s * 0.3, -s * 0.2, s * 0.05, -s * 0.34, s * 0.36, -s * 0.12);
    c.quadraticCurveTo(s * 0.46, 0, s * 0.36, s * 0.12);
    c.bezierCurveTo(s * 0.05, s * 0.34, -s * 0.3, s * 0.2, -s * 0.36, 0);
    c.fillStyle = lit(c, 0, 0, s * 0.4, a, b, e);
    c.fill();
    c.fillStyle = '#1d1512';
    for (const k of [-1, 1]) {
      c.beginPath();
      c.arc(-s * 0.28, k * s * 0.07, s * 0.035, 0, TAU);
      c.fill();
    }
  },
  beetle(c, s) {
    for (const k of [-1, 1]) for (const x of [-0.2, 0.02, 0.24]) line(c, [x * s, 0, x * 1.5 * s, k * s * 0.34, x * 2 * s, k * s * 0.44], s * 0.045, '#1d1512');
    for (const k of [-1, 1]) line(c, [-s * 0.42, k * s * 0.05, -s * 0.64, k * s * 0.2], s * 0.03, '#1d1512');
    c.beginPath();
    c.ellipse(-s * 0.36, 0, s * 0.13, s * 0.15, 0, 0, TAU);
    c.fillStyle = '#1d1512';
    c.fill();
    c.beginPath();
    c.ellipse(s * 0.08, 0, s * 0.4, s * 0.26, 0, 0, TAU);
    c.fillStyle = lit(c, s * 0.08, 0, s * 0.4, '#b0622a', '#6b3212', '#2b1206');
    c.fill();
    line(c, [-s * 0.26, 0, s * 0.47, 0], s * 0.02, '#1d0c04');
    c.beginPath();
    c.ellipse(0, -s * 0.12, s * 0.16, s * 0.03, 0, 0, TAU);
    c.fillStyle = 'rgb(255 230 200 / .6)';
    c.fill();
  },
};
const MAKE = { fragments: ['leg', 'leg', 'antenna', 'wing', 'shell', 'shell'], eggs: ['egg'], maggots: ['maggot'], mites: ['aphid'], insects: ['beetle'] };
const LENGTH = { fragments: 0.062, eggs: 0.042, maggots: 0.095, mites: 0.05, insects: 0.1 };

/** A few drawings of each kind, made once per plate size. */
export function sprites(R) {
  const set = {};
  for (const [kind, list] of Object.entries(MAKE)) {
    set[kind] = Array.from({ length: list.length > 1 ? 18 : 4 }, (_, i) => {
      const d = dice(kind + i),
        s = R * LENGTH[kind] * d.between(0.85, 1.2),
        canvas = document.createElement('canvas');
      canvas.width = canvas.height = Math.ceil(s * 1.6);
      const c = canvas.getContext('2d');
      c.translate(canvas.width / 2, canvas.height / 2);
      c.lineCap = c.lineJoin = 'round';
      pieces[list[i % list.length]](c, s, d);
      return canvas;
    });
  }
  return set;
}
