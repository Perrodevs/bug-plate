import test from 'node:test';
import assert from 'node:assert/strict';
import { FOODS, DINNERS, KINDS, MOST, defects, tally, remark, toHash, fromHash, foodById } from '../src/js/foods.js';

const count = (id, n = 1) => defects(foodById(id), n).map((d) => d.count);

test('Servings follow the FDA levels', () => {
  assert.deepEqual(count('pasta'), [56]); // 225 in 225 g
  assert.deepEqual(count('oregano'), [225]); // 1,250 in 10 g
  assert.deepEqual(count('chocolate'), [26]); // 60 in 100 g
  assert.deepEqual(count('peanutbutter'), [10]); // 30 in 100 g
  assert.deepEqual(count('sauce'), [38]); // 30 in 100 g
  assert.deepEqual(count('raisins'), [2, 6]); // 10 insects and 35 eggs in 8 oz
  assert.deepEqual(count('pasta', 4), [224]);
});
test('Every food has a serving, a known kind and at least one bit', () => {
  assert.equal(new Set(FOODS.map((f) => f.id)).size, FOODS.length);
  for (const f of FOODS) { assert.ok(f.grams > 0 && f.serving && f.product); for (const l of f.level) assert.ok(KINDS[l.kind]); assert.ok(count(f.id)[0] >= 1, f.id); }
});
test('The label adds up', () => {
  for (const { meal } of [...DINNERS, { meal: Object.fromEntries(FOODS.map((f) => [f.id, MOST])) }]) {
    const { rows, kinds, total } = tally(meal), sum = (l) => l.reduce((a, b) => a + b, 0);
    assert.equal(sum(rows.map((r) => r.count)), total);
    assert.equal(sum(Object.values(kinds)), total);
    assert.ok(remark({ rows, total }).endsWith('.'));
  }
  assert.equal(tally({}).total, 0);
});
test('A link brings back the same dinner and ignores nonsense', () => {
  for (const { meal } of DINNERS) assert.deepEqual(fromHash('#' + toHash(meal)), meal);
  assert.deepEqual(fromHash('#pasta.99,rat.2,oregano.x,__proto__,<b>'), { pasta: MOST });
});
