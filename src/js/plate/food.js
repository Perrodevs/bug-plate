import { dice, blob, lit, shade, noShade, TAU } from './kit.js';

// The plate is a circle of radius 1. area: how far from its food a bug can land. z: what goes on top.
export const SPOTS = {
  pancake: { area: 0.42, z: 0 },
  pasta: { area: 0.48, z: 1 },
  sauce: { area: 0.3, z: 3 },
  mushrooms: { area: 0.34, z: 4 },
  broccoli: { area: 0.2, z: 5 },
  raspberries: { area: 0.2, z: 5 },
  spinach: { area: 0.2, z: 5 },
  chocolate: { area: 0.17, z: 5 },
  raisins: { area: 0.18, z: 5 },
  peanutbutter: { area: 0.15, z: 5 },
  sauerkraut: { area: 0.19, z: 5 },
  oregano: { area: 0.6, z: 7 },
  cinnamon: { area: 0.5, z: 7 },
  paprika: { area: 0.56, z: 7 },
  pepper: { area: 0.62, z: 7 },
};
const MIDDLE = ['pancake', 'pasta', 'sauce', 'mushrooms'],
  RING = Object.keys(SPOTS).filter((id) => SPOTS[id].z === 5);

/** Where everything sits: the main dish in the middle and the sides around it. Without a main dish, the sides take the middle. */
export function layout(ids) {
  const sides = RING.filter((id) => ids.includes(id)),
    n = sides.length,
    main = MIDDLE.some((id) => ids.includes(id));
  const far = main ? 0.6 : ([0, 0, 0.3, 0.37, 0.43][n] ?? 0.52),
    scale = main ? (n > 5 ? 0.92 : 1.05) : ([1, 1.9, 1.6, 1.5, 1.3][n] ?? 1.1),
    start = main ? -2.5 : n === 2 ? Math.PI : -Math.PI / 2;
  const spots = {};
  for (const id of ids) {
    const i = sides.indexOf(id),
      a = start + (i / n) * TAU;
    spots[id] = i < 0 ? { x: 0, y: 0, s: 1 } : { x: Math.cos(a) * far, y: Math.sin(a) * far, s: scale };
  }
  return spots;
}

// Each function paints one food with the plate's radius (R) as its ruler.
const paint = {
  pasta(c, R, n) {
    const d = dice('pasta'),
      size = 0.46 + n * 0.035;
    c.save();
    shade(c, R * 0.06, R * 0.03);
    blob(c, 0, 0, R * size * 0.97, R * size * 0.92, d, 0.05);
    c.fillStyle = '#d59a3a';
    c.fill();
    c.restore();
    c.lineCap = 'round';
    const strand = (x, y, r, flat, turn, from, sweep) => {
      const path = () => {
        c.beginPath();
        c.ellipse(x, y, r, r * flat, turn, from, from + sweep);
      };
      path();
      c.lineWidth = R * 0.036;
      c.strokeStyle = '#a9691c';
      c.stroke();
      path();
      c.lineWidth = R * 0.028;
      c.strokeStyle = d.pick(['#eebd57', '#f3c865', '#e9b34a', '#f6d07a']);
      c.stroke();
      c.save();
      c.translate(-R * 0.003, -R * 0.005);
      path();
      c.lineWidth = R * 0.007;
      c.strokeStyle = 'rgb(255 244 205 / .8)';
      c.stroke();
      c.restore();
    };
    // First a bed of long strands that fills the nest, then loose loops on top.
    for (let i = 0; i < 110; i++) {
      const k = 1 - i / 110;
      strand(
        d.between(-0.03, 0.03) * R,
        d.between(-0.03, 0.03) * R,
        R * size * (0.06 + 0.94 * k),
        d.between(0.86, 0.98),
        d.next() * 3,
        d.next() * TAU,
        d.between(1.2, 3),
      );
    }
    for (let i = 0; i < 90 + n * 20; i++) {
      const r = d.between(0.1, 0.27) * R,
        a = d.next() * TAU,
        far = Math.sqrt(d.next()) * (R * size - r);
      strand(Math.cos(a) * far, Math.sin(a) * far, r, d.between(0.6, 1), d.next() * 3, d.next() * TAU, d.between(1.1, 3.2));
    }
  },
  sauce(c, R, n) {
    const d = dice('sauce'),
      r = R * (0.26 + n * 0.035);
    shade(c, R * 0.03, R * 0.018, 'rgb(90 10 0 / .5)');
    blob(c, 0, 0, r, r * 0.88, d, 0.17, 13);
    c.fillStyle = lit(c, 0, 0, r, '#ee4a26', '#d02c12', '#a01806');
    c.fill();
    noShade(c);
    for (let i = 0; i < 30; i++) {
      const a = d.next() * TAU,
        q = Math.sqrt(d.next()) * r * 0.82;
      blob(c, Math.cos(a) * q, Math.sin(a) * q * 0.88, R * d.between(0.015, 0.045), R * d.between(0.012, 0.03), d, 0.25, 7, d.next() * 3);
      c.fillStyle = d.pick(['#e23c1b', '#b92009', '#f05a34', '#c62a10']);
      c.fill();
    }
    c.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const a = d.next() * TAU,
        q = Math.sqrt(d.next()) * r * 0.75,
        x = Math.cos(a) * q,
        y = Math.sin(a) * q * 0.85;
      c.beginPath();
      c.ellipse(x, y, R * 0.03, R * 0.012, -0.5, 3.4, 5.4);
      c.lineWidth = R * 0.008;
      c.strokeStyle = 'rgb(255 220 200 / .75)';
      c.stroke();
    }
  },
  mushrooms(c, R, n) {
    const d = dice('mushrooms');
    for (let i = 0; i < 6 + n * 3; i++) {
      const a = i * 2.4 + 0.4,
        q = R * (0.1 + 0.29 * Math.sqrt((i + 0.4) / (6 + n * 3))),
        s = R * d.between(0.075, 0.1);
      c.save();
      c.translate(Math.cos(a) * q, Math.sin(a) * q);
      c.rotate(d.next() * TAU);
      shade(c, R * 0.02, R * 0.012);
      const cut = (k) => {
        c.beginPath();
        c.moveTo(-s * k, s * 0.12 * k);
        c.bezierCurveTo(-s * 1.15 * k, -s * 1.05 * k, s * 1.15 * k, -s * 1.05 * k, s * k, s * 0.12 * k);
        c.quadraticCurveTo(s * 0.75 * k, s * 0.42 * k, s * 0.3 * k, s * 0.2 * k);
        c.quadraticCurveTo(s * 0.22 * k, s * 0.7 * k, s * 0.36 * k, s * 0.98 * k);
        c.quadraticCurveTo(0, s * 1.12 * k, -s * 0.36 * k, s * 0.98 * k);
        c.quadraticCurveTo(-s * 0.22 * k, s * 0.7 * k, -s * 0.3 * k, s * 0.2 * k);
        c.quadraticCurveTo(-s * 0.75 * k, s * 0.42 * k, -s * k, s * 0.12 * k);
        c.closePath();
      };
      cut(1);
      c.fillStyle = '#a77a4c';
      c.fill();
      noShade(c);
      cut(0.88);
      c.fillStyle = '#eddcbc';
      c.fill();
      c.beginPath();
      c.moveTo(-s * 0.68, s * 0.12);
      c.quadraticCurveTo(0, -s * 0.3, s * 0.68, s * 0.12);
      c.quadraticCurveTo(0, s * 0.02, -s * 0.68, s * 0.12);
      c.fillStyle = '#8d6238';
      c.fill();
      c.restore();
    }
  },
  pancake(c, R, n) {
    const d = dice('pancake');
    for (let i = 0; i < n; i++) {
      const x = d.between(-0.03, 0.03) * R,
        y = -i * R * 0.028,
        r = R * 0.47;
      shade(c, R * 0.05, R * 0.03);
      blob(c, x, y, r, r * 0.97, d, 0.025, 14);
      c.fillStyle = '#f2cf88';
      c.fill();
      noShade(c);
      blob(c, x, y - R * 0.008, r * 0.955, r * 0.925, d, 0.03, 14);
      c.fillStyle = lit(c, x, y, r, '#d98f3d', '#c5752a', '#a9591a');
      c.fill();
    }
    const y = -(n - 1) * R * 0.028;
    for (let i = 0; i < 46; i++) {
      const a = d.next() * TAU,
        q = Math.sqrt(d.next()) * R * 0.4;
      blob(c, Math.cos(a) * q, y + Math.sin(a) * q, R * d.between(0.008, 0.04), R * d.between(0.006, 0.026), d, 0.3, 7, d.next() * 3);
      c.fillStyle = d.pick(['rgb(236 176 96 / .5)', 'rgb(140 68 16 / .28)', 'rgb(247 205 134 / .4)']);
      c.fill();
    }
    c.save();
    shade(c, R * 0.02, R * 0.014);
    c.translate(-R * 0.03, y - R * 0.02);
    c.rotate(0.3);
    c.beginPath();
    c.roundRect(-R * 0.08, -R * 0.07, R * 0.16, R * 0.14, R * 0.02);
    c.fillStyle = '#ffe68a';
    c.fill();
    noShade(c);
    c.beginPath();
    c.roundRect(-R * 0.068, -R * 0.06, R * 0.1, R * 0.03, R * 0.012);
    c.fillStyle = 'rgb(255 255 255 / .55)';
    c.fill();
    c.restore();
  },
  broccoli(c, R, n) {
    const d = dice('broccoli'),
      heads = [
        [0, 0, 1],
        [-0.11, 0.17, 0.8],
        [0.15, -0.13, 0.78],
        [-0.17, -0.1, 0.72],
        [0.1, 0.19, 0.7],
      ].slice(0, 2 + n);
    for (const [hx, hy, k] of heads) {
      const x = hx * R,
        y = hy * R,
        s = R * 0.155 * k;
      c.save();
      c.translate(x, y);
      c.rotate(d.between(-0.6, 0.6));
      shade(c, R * 0.03, R * 0.02);
      c.beginPath();
      c.moveTo(-s * 0.32, 0);
      c.lineTo(-s * 0.26, s * 1.45);
      c.quadraticCurveTo(0, s * 1.6, s * 0.26, s * 1.45);
      c.lineTo(s * 0.32, 0);
      c.fillStyle = '#a5c46a';
      c.fill();
      blob(c, 0, -s * 0.1, s, s * 0.86, d, 0.1);
      c.fillStyle = '#234f1c';
      c.fill();
      noShade(c);
      for (let i = 0; i < 90; i++) {
        const a = d.next() * TAU,
          q = Math.sqrt(d.next()) * s,
          u = Math.cos(a) * q,
          v = Math.sin(a) * q * 0.86 - s * 0.1,
          up = (1 - v / s) / 2;
        c.beginPath();
        c.arc(u, v, s * d.between(0.09, 0.17), 0, TAU);
        c.fillStyle = up > 0.62 ? d.pick(['#6fae3d', '#5c9b33', '#7fbd49']) : d.pick(['#3f7d29', '#2f6821', '#4b8b2e']);
        c.fill();
      }
      c.restore();
    }
  },
  spinach(c, R, n) {
    const d = dice('spinach');
    for (let i = 0; i < 9 + n * 3; i++) {
      const a = d.next() * TAU,
        q = Math.sqrt(d.next()) * R * 0.15,
        s = R * d.between(0.13, 0.2);
      c.save();
      c.translate(Math.cos(a) * q, Math.sin(a) * q);
      c.rotate(d.next() * TAU);
      shade(c, R * 0.015, R * 0.012, 'rgb(0 20 0 / .45)');
      c.beginPath();
      c.moveTo(0, -s);
      c.bezierCurveTo(s * 0.75, -s * 0.6, s * 0.62, s * 0.35, 0, s * 0.62);
      c.bezierCurveTo(-s * 0.62, s * 0.35, -s * 0.75, -s * 0.6, 0, -s);
      c.fillStyle = d.pick(['#24581f', '#2f6b27', '#1c4a19', '#397a2d']);
      c.fill();
      noShade(c);
      c.strokeStyle = 'rgb(170 206 120 / .65)';
      c.lineCap = 'round';
      c.lineWidth = R * 0.009;
      c.beginPath();
      c.moveTo(0, -s * 0.8);
      c.lineTo(0, s * 0.95);
      c.stroke();
      c.lineWidth = R * 0.004;
      for (const v of [-0.4, -0.1, 0.18]) {
        c.beginPath();
        c.moveTo(-s * 0.36, s * (v - 0.2));
        c.lineTo(0, s * v);
        c.lineTo(s * 0.36, s * (v - 0.2));
        c.stroke();
      }
      c.restore();
    }
  },
  peanutbutter(c, R, n) {
    const d = dice('peanutbutter'),
      r = R * (0.15 + n * 0.022);
    shade(c, R * 0.04, R * 0.024);
    blob(c, 0, 0, r, r * 0.92, d, 0.08);
    c.fillStyle = lit(c, 0, 0, r, '#dba05a', '#c07f38', '#935618');
    c.fill();
    noShade(c);
    c.lineCap = 'round';
    c.lineWidth = r * 0.19;
    for (const [w, col, off] of [
      [0.2, '#a4662a', 0.03],
      [0.15, '#dca45f', -0.01],
      [0.05, 'rgb(255 232 190 / .8)', -0.05],
    ]) {
      c.beginPath();
      for (let i = 0; i <= 90; i++) {
        const t = i / 90,
          a = t * TAU * 2.4,
          q = r * 0.76 * (1 - t);
        c.lineTo(Math.cos(a) * q, Math.sin(a) * q * 0.9 + off * r);
      }
      c.lineWidth = r * w;
      c.strokeStyle = col;
      c.stroke();
    }
  },
  chocolate(c, R, n) {
    const d = dice('chocolate'),
      s = R * 0.115;
    c.rotate(0.28);
    for (let i = 0; i < 4 + n * 2; i++) {
      const x = ((i % 2) - 0.5) * s * 1.04,
        y = (Math.floor(i / 2) - (3 + n) / 2 + 0.5) * s * 1.04 * 0.95,
        loose = i >= 6 ? d.between(-0.12, 0.12) : 0;
      c.save();
      c.translate(x, y);
      c.rotate(loose);
      shade(c, R * 0.03, R * 0.02);
      c.fillStyle = '#4a2511';
      c.beginPath();
      c.roundRect(-s / 2, -s / 2, s, s, s * 0.08);
      c.fill();
      noShade(c);
      const e = s * 0.5,
        f = s * 0.32;
      for (const [pts, col] of [
        [[-e, -e, e, -e, f, -f, -f, -f], '#8b5330'],
        [[-e, -e, -f, -f, -f, f, -e, e], '#74421f'],
        [[e, -e, e, e, f, f, f, -f], '#3b1c0b'],
        [[-e, e, e, e, f, f, -f, f], '#2f1507'],
      ]) {
        c.beginPath();
        c.moveTo(pts[0], pts[1]);
        for (let j = 2; j < 8; j += 2) c.lineTo(pts[j], pts[j + 1]);
        c.closePath();
        c.fillStyle = col;
        c.fill();
      }
      const g = c.createLinearGradient(-f, -f, f, f);
      g.addColorStop(0, '#6d3d20');
      g.addColorStop(1, '#4d2712');
      c.fillStyle = g;
      c.fillRect(-f, -f, f * 2, f * 2);
      c.restore();
    }
  },
  raspberries(c, R, n) {
    const d = dice('raspberries'),
      spots = [
        [-0.13, 0.03],
        [0.12, 0.05],
        [0, -0.08],
        [0.02, 0.14],
        [0.23, -0.03],
        [-0.24, -0.06],
        [0.13, -0.15],
        [-0.12, -0.16],
        [-0.16, 0.18],
        [0.2, 0.19],
      ].slice(0, 2 + n * 2);
    for (const [x, y] of spots) {
      const s = R * d.between(0.083, 0.098);
      c.save();
      c.translate(x * R, y * R);
      c.rotate(d.next() * TAU);
      shade(c, R * 0.03, R * 0.02, 'rgb(70 0 20 / .5)');
      c.beginPath();
      c.ellipse(0, 0, s, s * 1.1, 0, 0, TAU);
      c.fillStyle = '#7d0a2a';
      c.fill();
      noShade(c);
      for (const [ring, many] of [
        [0.82, 13],
        [0.5, 9],
        [0.18, 4],
      ])
        for (let i = 0; i < many; i++) {
          const a = (i / many) * TAU + ring * 5,
            u = Math.cos(a) * s * ring,
            v = Math.sin(a) * s * ring * 1.1,
            r = s * 0.24;
          c.beginPath();
          c.arc(u, v, r, 0, TAU);
          c.fillStyle = lit(c, u, v, r, '#ff7d97', '#d9204e', '#93092f');
          c.fill();
        }
      c.restore();
    }
  },
  raisins(c, R, n) {
    const d = dice('raisins');
    for (let i = 0; i < 7 + n * 5; i++) {
      const a = d.next() * TAU,
        q = Math.sqrt(d.next()),
        s = R * d.between(0.036, 0.05);
      c.save();
      c.translate(Math.cos(a) * q * R * 0.24, Math.sin(a) * q * R * 0.12);
      c.rotate(d.next() * TAU);
      shade(c, R * 0.02, R * 0.012);
      blob(c, 0, 0, s * 1.3, s, d, 0.13, 9);
      c.fillStyle = lit(c, 0, 0, s * 1.3, '#f6cf66', '#d99a2b', '#9c5f12');
      c.fill();
      noShade(c);
      c.strokeStyle = 'rgb(120 66 8 / .55)';
      c.lineWidth = R * 0.005;
      for (let j = -1; j < 2; j++) {
        c.beginPath();
        c.moveTo(-s * 0.9, j * s * 0.4);
        c.quadraticCurveTo(d.between(-0.4, 0.4) * s, j * s * 0.8, s * 0.9, j * s * 0.3);
        c.stroke();
      }
      c.restore();
    }
  },
  sauerkraut(c, R, n) {
    const d = dice('sauerkraut'),
      r = R * (0.17 + n * 0.018);
    shade(c, R * 0.03, R * 0.02);
    blob(c, 0, 0, r, r * 0.85, d, 0.12);
    c.fillStyle = '#c9b76a';
    c.fill();
    noShade(c);
    c.lineCap = 'round';
    for (let i = 0; i < 120; i++) {
      const a = d.next() * TAU,
        q = Math.sqrt(d.next()) * r * 0.85,
        x = Math.cos(a) * q,
        y = Math.sin(a) * q * 0.85,
        t = d.next() * TAU,
        l = r * d.between(0.25, 0.55),
        bend = r * d.between(-0.25, 0.25);
      const path = () => {
        c.beginPath();
        c.moveTo(x - Math.cos(t) * l, y - Math.sin(t) * l);
        c.quadraticCurveTo(x + Math.sin(t) * bend, y - Math.cos(t) * bend, x + Math.cos(t) * l, y + Math.sin(t) * l);
      };
      path();
      c.lineWidth = R * 0.02;
      c.strokeStyle = 'rgb(140 118 48 / .7)';
      c.stroke();
      path();
      c.lineWidth = R * 0.014;
      c.strokeStyle = d.pick(['#f2e9b8', '#e8dc9c', '#f8f2cf', '#dccd84']);
      c.stroke();
    }
  },
  oregano(c, R, n) {
    flakes(c, R, 'oregano', 170 * n, 0.62, [0.006, 0.015], ['#59702c', '#6f8638', '#42561f', '#8a9a4d']);
  },
  cinnamon(c, R, n) {
    flakes(c, R, 'cinnamon', 420 * n, 0.52, [0.002, 0.006], ['#8a4316', '#a65a22', '#6f3210', '#b96d30']);
  },
  paprika(c, R, n) {
    flakes(c, R, 'paprika', 420 * n, 0.58, [0.002, 0.006], ['#b3240c', '#d03a16', '#8d1a08', '#e05a2a']);
  },
  pepper(c, R, n) {
    flakes(c, R, 'pepper', 90 * n, 0.64, [0.003, 0.009], ['#2b2623', '#4a423b', '#1b1816', '#7a6f62']);
  },
};
function flakes(c, R, seed, many, reach, [small, big], colors) {
  const d = dice(seed);
  for (let i = 0; i < many; i++) {
    const a = d.next() * TAU,
      q = d.next() ** 0.62 * reach * R;
    blob(c, Math.cos(a) * q, Math.sin(a) * q, R * d.between(small, big), R * d.between(small, big) * 0.6, d, 0.35, 5, d.next() * 3);
    c.fillStyle = d.pick(colors);
    c.fill();
  }
}

export const SHARP = 1.6; // drawn bigger than needed, because sides can grow

/** A canvas with one food in its center. */
export function drawFood(id, servings, R) {
  const canvas = document.createElement('canvas'),
    side = SPOTS[id].z === 5,
    r = side ? R * SHARP : R;
  canvas.width = canvas.height = Math.ceil(side ? r * 0.95 : R * 1.6);
  const c = canvas.getContext('2d');
  c.translate(canvas.width / 2, canvas.height / 2);
  paint[id](c, r, servings);
  return canvas;
}
/** A close-up for the menu. */
export function drawIcon(id, size) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const c = canvas.getContext('2d'),
    zoom =
      { broccoli: 1.25, spinach: 1.45, chocolate: 1.4, peanutbutter: 2.3, raspberries: 1.7, raisins: 1.5, sauce: 1.4, mushrooms: 1.15, sauerkraut: 2 }[id] ??
      0.9;
  c.translate(size / 2, size / 2 - (id === 'broccoli' ? size * 0.04 : 0));
  // A pinch of a spice would be lost at this size, so the menu shows a pile.
  if (SPOTS[id].z === 7) {
    const pile = { oregano: '#59702c', cinnamon: '#8a4316', paprika: '#b3240c', pepper: '#4a423b' }[id];
    blob(c, 0, 0, size * 0.27, size * 0.24, dice(id + 'pile'), 0.12);
    c.fillStyle = pile;
    c.fill();
    c.scale(0.62, 0.58);
    paint[id](c, size, id === 'pepper' ? 9 : 4);
  } else paint[id](c, size * 0.98 * zoom, 1);
  return canvas;
}
export function drawPlate(c, R) {
  shade(c, R * 0.085, R * 0.035, 'rgb(110 60 0 / .55)');
  c.beginPath();
  c.arc(0, 0, R, 0, TAU);
  c.fillStyle = '#f7f8f6';
  c.fill();
  noShade(c);
  c.beginPath();
  c.arc(0, 0, R * 0.985, 0, TAU);
  const rim = c.createLinearGradient(-R, -R, R, R);
  rim.addColorStop(0, '#ffffff');
  rim.addColorStop(1, '#dfe3e2');
  c.fillStyle = rim;
  c.fill();
  c.lineWidth = R * 0.022;
  c.strokeStyle = '#1f4fb4';
  c.beginPath();
  c.arc(0, 0, R * 0.935, 0, TAU);
  c.stroke();
  c.lineWidth = R * 0.007;
  c.beginPath();
  c.arc(0, 0, R * 0.9, 0, TAU);
  c.stroke();
  c.beginPath();
  c.arc(0, 0, R * 0.74, 0, TAU);
  const well = c.createLinearGradient(-R * 0.6, -R * 0.6, R * 0.6, R * 0.6);
  well.addColorStop(0, '#d9dedd');
  well.addColorStop(0.35, '#f4f6f5');
  well.addColorStop(1, '#ffffff');
  c.fillStyle = well;
  c.fill();
}
