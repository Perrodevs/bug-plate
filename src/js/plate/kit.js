/** Same seed, same drawing: food doesn't change shape when you add more. */
export function dice(seed) {
  let n = [...String(seed)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0;
  const next = () => {
    n = (n + 0x6d2b79f5) | 0;
    let t = Math.imul(n ^ (n >>> 15), 1 | n);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return { next, between: (a, b) => a + (b - a) * next(), pick: (list) => list[Math.floor(next() * list.length)] };
}
export const TAU = Math.PI * 2;

/** A soft closed shape. wobble 0 is a circle. */
export function blob(c, x, y, rx, ry, d, wobble = 0.1, points = 11, turn = 0) {
  const p = Array.from({ length: points }, (_, i) => {
    const a = (i / points) * TAU,
      k = 1 + d.between(-wobble, wobble),
      u = Math.cos(a) * rx * k,
      v = Math.sin(a) * ry * k;
    return [x + u * Math.cos(turn) - v * Math.sin(turn), y + u * Math.sin(turn) + v * Math.cos(turn)];
  });
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  c.beginPath();
  c.moveTo(...mid(p[points - 1], p[0]));
  for (let i = 0; i < points; i++) c.quadraticCurveTo(...p[i], ...mid(p[i], p[(i + 1) % points]));
  c.closePath();
}
export function lit(c, x, y, r, light, base, dark) {
  const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r * 1.05);
  g.addColorStop(0, light);
  g.addColorStop(0.55, base);
  g.addColorStop(1, dark);
  return g;
}
export function shade(c, blur, y, color = 'rgb(60 30 0 / .35)') {
  c.shadowBlur = blur;
  c.shadowOffsetY = y;
  c.shadowColor = color;
}
export function noShade(c) {
  c.shadowColor = 'transparent';
  c.shadowBlur = c.shadowOffsetY = 0;
}
