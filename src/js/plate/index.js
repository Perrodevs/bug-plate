import { FOODS, defects } from '../foods.js';
import { SPOTS, SHARP, layout, drawFood, drawPlate } from './food.js';
import { sprites } from './bugs.js';
import { TAU } from './kit.js';

const EDGE = 0.445; // the plate's radius, as a part of the canvas
const still = matchMedia('(prefers-reduced-motion: reduce)');

/** The plate: food lands, then its bugs rain down on it. */
export function createPlate(canvas, { onland }) {
  const c = canvas.getContext('2d');
  let R = 0,
    base,
    bugArt,
    foods = new Map(),
    bugs = [],
    frame = 0,
    last = 0;
  const pointer = { x: 9, y: 9, vx: 0, vy: 0 };

  function resize() {
    const size = Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio || 1));
    if (!size || size === canvas.width) return;
    canvas.width = canvas.height = size;
    R = size * EDGE;
    base = document.createElement('canvas');
    base.width = base.height = size;
    const b = base.getContext('2d');
    b.translate(size / 2, size / 2);
    drawPlate(b, R);
    bugArt = sprites(R);
    for (const [id, f] of foods) f.art = drawFood(id, f.servings, R);
    wake();
  }

  /** Change the plate to match a meal. Only what's new falls. */
  function serve(meal) {
    let delay = 0;
    const spots = layout(FOODS.filter((f) => meal[f.id]).map((f) => f.id));
    for (const food of FOODS) {
      const servings = meal[food.id] ?? 0,
        before = foods.get(food.id)?.servings ?? 0;
      if (servings === before) {
        if (servings) foods.get(food.id).to = spots[food.id];
        continue;
      }
      if (!servings) {
        foods.delete(food.id);
        bugs = bugs.filter((b) => b.food !== food.id);
        continue;
      }
      const old = foods.get(food.id),
        at = old?.at ?? { ...spots[food.id] };
      foods.set(food.id, { at, to: spots[food.id], servings, art: drawFood(food.id, servings, R), drop: still.matches ? 0 : 1, wait: delay });
      for (const { kind, count } of defects(food, servings)) {
        const mine = bugs.filter((b) => b.food === food.id && b.kind === kind);
        if (mine.length > count) {
          const gone = new Set(mine.slice(count));
          bugs = bugs.filter((b) => !gone.has(b));
        }
        const fresh = Math.max(0, count - mine.length),
          spread = Math.min(2.6, 0.35 + fresh * 0.035);
        for (let i = 0; i < fresh; i++) bugs.push(bug(food.id, at, kind, delay + 0.5 + (i / fresh) ** 0.8 * spread));
      }
      delay += 0.35;
    }
    wake();
  }
  function bug(food, at, kind, wait) {
    const a = Math.random() * TAU,
      q = Math.random() ** 0.6 * SPOTS[food].area * at.s,
      landed = still.matches;
    return {
      food,
      kind,
      art: Math.floor(Math.random() * 1000),
      x: at.x + Math.cos(a) * q,
      y: at.y + Math.sin(a) * q,
      z: landed ? 0 : 1.3 + Math.random() * 0.4,
      vx: 0,
      vy: 0,
      vz: 0,
      turn: Math.random() * TAU,
      spin: (Math.random() - 0.5) * 14,
      wait: landed ? 0 : wait,
      landed,
    };
  }

  function step(dt) {
    let busy = false;
    for (const [id, f] of foods) {
      // Make room for other foods. The bugs go along with theirs.
      const { at, to } = f;
      if (Math.abs(at.x - to.x) + Math.abs(at.y - to.y) + Math.abs(at.s - to.s) > 0.001) {
        const k = still.matches ? 1 : 1 - Math.exp(-7 * dt),
          x = at.x + (to.x - at.x) * k,
          y = at.y + (to.y - at.y) * k,
          s = at.s + (to.s - at.s) * k;
        for (const b of bugs)
          if (b.food === id) {
            b.x = x + ((b.x - at.x) * s) / at.s;
            b.y = y + ((b.y - at.y) * s) / at.s;
          }
        Object.assign(at, { x, y, s });
        busy = true;
      }
      if (f.wait > 0) {
        f.wait -= dt;
        busy = true;
      } else if (f.drop > 0) {
        f.drop = Math.max(0, f.drop - dt * 3.4);
        busy = true;
      }
    }
    let heard = 0;
    for (const b of bugs) {
      if (b.wait > 0) {
        b.wait -= dt;
        busy = true;
        continue;
      }
      if (b.z > 0 || b.vz) {
        busy = true;
        b.vz -= 7 * dt;
        b.z += b.vz * dt;
        b.turn += b.spin * dt;
        if (b.z <= 0) {
          b.z = 0;
          if (!b.landed) {
            b.landed = true;
            heard++;
          }
          if (b.vz < -1.2) {
            b.vz *= -0.28;
            b.vx += (Math.random() - 0.5) * 0.5;
            b.vy += (Math.random() - 0.5) * 0.5;
            b.spin *= 0.5;
          } else b.vz = 0;
        }
      }
      const dx = b.x - pointer.x,
        dy = b.y - pointer.y,
        near = Math.hypot(dx, dy);
      if (near < 0.09 && b.z < 0.1 && Math.hypot(pointer.vx, pointer.vy) > 0.2) {
        b.vx += pointer.vx * 0.35 + (dx / (near || 1)) * 0.25;
        b.vy += pointer.vy * 0.35 + (dy / (near || 1)) * 0.25;
        b.spin = (Math.random() - 0.5) * 20;
      }
      if (b.vx || b.vy) {
        busy = true;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (!b.z) {
          const slow = Math.exp(-6 * dt);
          b.vx *= slow;
          b.vy *= slow;
          b.turn += b.spin * dt * 0.4;
        }
        const far = Math.hypot(b.x, b.y);
        if (far > 0.88) {
          b.x *= 0.88 / far;
          b.y *= 0.88 / far;
          b.vx *= -0.3;
          b.vy *= -0.3;
        }
        if (Math.hypot(b.vx, b.vy) < 0.01) b.vx = b.vy = 0;
      }
    }
    pointer.vx *= 0.8;
    pointer.vy *= 0.8;
    if (heard)
      onland(
        heard,
        bugs.reduce((n, b) => n + b.landed, 0),
      );
    return busy;
  }

  /** Paint the plate on any canvas context, centered on 0,0 with radius r. */
  function draw(t, r) {
    const k = r / R;
    t.save();
    t.scale(k, k);
    t.drawImage(base, -base.width / 2, -base.height / 2);
    for (const [id, f] of [...foods].sort((a, b) => SPOTS[a[0]].z - SPOTS[b[0]].z)) {
      if (f.wait > 0) continue;
      const e = f.drop ** 2,
        s = ((1 + e * 0.5) * f.at.s) / (SPOTS[id].z === 5 ? SHARP : 1);
      t.save();
      t.globalAlpha = 1 - e;
      t.translate(f.at.x * R, (f.at.y - e * 0.2) * R);
      t.scale(s, s);
      t.drawImage(f.art, -f.art.width / 2, -f.art.height / 2);
      t.restore();
    }
    for (const pass of [0, 1])
      for (const b of bugs) {
        if (b.wait > 0) continue;
        const art = bugArt[b.kind][b.art % bugArt[b.kind].length],
          w = art.width,
          up = 1 + b.z * 1.5;
        if (!pass) {
          t.globalAlpha = 0.3 * Math.max(0.15, 1 - b.z);
          t.fillStyle = '#2a1000';
          t.beginPath();
          t.ellipse(b.x * R + b.z * R * 0.1, b.y * R + R * 0.006 + b.z * R * 0.16, w * 0.24 * up, w * 0.13 * up, b.turn, 0, TAU);
          t.fill();
          continue;
        }
        t.save();
        t.globalAlpha = Math.min(1, (1.75 - b.z) * 3);
        t.translate(b.x * R, b.y * R - b.z * R * 0.35);
        t.rotate(b.turn);
        t.scale(up, up);
        t.drawImage(art, -w / 2, -w / 2);
        t.restore();
      }
    t.restore();
  }

  function tick(now) {
    const dt = Math.min(0.04, (now - last) / 1000 || 0.016);
    last = now;
    const busy = step(dt);
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.save();
    c.translate(canvas.width / 2, canvas.height / 2);
    draw(c, R);
    c.restore();
    frame = busy ? requestAnimationFrame(tick) : 0;
  }
  function wake() {
    if (!frame && R) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  canvas.addEventListener('pointermove', (e) => {
    const box = canvas.getBoundingClientRect(),
      x = ((e.clientX - box.left) / box.width - 0.5) / EDGE,
      y = ((e.clientY - box.top) / box.height - 0.5) / EDGE;
    pointer.vx = Math.max(-2, Math.min(2, (x - pointer.x) * 20));
    pointer.vy = Math.max(-2, Math.min(2, (y - pointer.y) * 20));
    pointer.x = x;
    pointer.y = y;
    if (bugs.length) wake();
  });
  canvas.addEventListener('pointerleave', () => {
    pointer.x = pointer.y = 9;
    pointer.vx = pointer.vy = 0;
  });
  new ResizeObserver(resize).observe(canvas);
  resize();
  return { serve, draw, landed: () => bugs.reduce((n, b) => n + b.landed, 0) };
}
