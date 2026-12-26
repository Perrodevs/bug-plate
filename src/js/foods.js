// Every number here comes from the FDA's Food Defect Levels Handbook:
// https://www.fda.gov/food/current-good-manufacturing-practices-cgmps-food-and-dietary-supplements/food-defect-levels-handbook
//
// level: how many defects, in how many grams, at which the FDA can act.
// Those levels are not averages. The FDA says real averages are much lower.

export const KINDS = {
  fragments: { one: 'insect fragment', many: 'insect fragments' },
  eggs: { one: 'fly egg', many: 'fly eggs' },
  maggots: { one: 'maggot', many: 'maggots' },
  mites: { one: 'aphid, thrips or mite', many: 'aphids, thrips and mites' },
  insects: { one: 'whole insect', many: 'whole insects' },
};

export const FOODS = [
  { id: 'pasta', name: 'Pasta', serving: '2 oz dry', grams: 56, product: 'Macaroni and noodle products', level: [{ kind: 'fragments', count: 225, per: 225 }] },
  {
    id: 'sauce',
    name: 'Tomato sauce',
    serving: '1/2 cup',
    grams: 125,
    product: 'Tomato paste, pizza and other sauces',
    level: [{ kind: 'eggs', count: 30, per: 100 }],
  },
  {
    id: 'mushrooms',
    name: 'Mushrooms',
    serving: '1/2 cup canned',
    grams: 78,
    product: 'Mushrooms, canned, drained',
    level: [{ kind: 'maggots', count: 20, per: 100 }],
  },
  { id: 'broccoli', name: 'Broccoli', serving: '3 oz frozen', grams: 85, product: 'Broccoli, frozen', level: [{ kind: 'mites', count: 60, per: 100 }] },
  { id: 'spinach', name: 'Spinach', serving: '3 oz frozen', grams: 85, product: 'Spinach, canned or frozen', level: [{ kind: 'mites', count: 50, per: 100 }] },
  { id: 'pancake', name: 'Pancake', serving: '1/4 cup flour', grams: 30, product: 'Wheat flour', level: [{ kind: 'fragments', count: 75, per: 50 }] },
  { id: 'peanutbutter', name: 'Peanut butter', serving: '2 tbsp', grams: 32, product: 'Peanut butter', level: [{ kind: 'fragments', count: 30, per: 100 }] },
  {
    id: 'chocolate',
    name: 'Chocolate',
    serving: '1.5 oz bar',
    grams: 43,
    product: 'Chocolate and chocolate liquor',
    level: [{ kind: 'fragments', count: 60, per: 100 }],
  },
  {
    id: 'raspberries',
    name: 'Raspberries',
    serving: '1 cup frozen',
    grams: 140,
    product: 'Berries, canned and frozen (drupelet)',
    level: [{ kind: 'insects', count: 10, per: 500 }],
  },
  {
    id: 'raisins',
    name: 'Golden raisins',
    serving: '1/4 cup',
    grams: 40,
    product: 'Raisins, golden',
    level: [
      { kind: 'insects', count: 10, per: 227 },
      { kind: 'eggs', count: 35, per: 227 },
    ],
  },
  { id: 'sauerkraut', name: 'Sauerkraut', serving: '1/2 cup', grams: 71, product: 'Sauerkraut', level: [{ kind: 'mites', count: 50, per: 100 }] },
  { id: 'oregano', name: 'Oregano', serving: '1 tsp ground', grams: 1.8, product: 'Oregano, ground', level: [{ kind: 'fragments', count: 1250, per: 10 }] },
  { id: 'cinnamon', name: 'Cinnamon', serving: '1 tsp ground', grams: 2.6, product: 'Cinnamon, ground', level: [{ kind: 'fragments', count: 400, per: 50 }] },
  { id: 'paprika', name: 'Paprika', serving: '1 tsp ground', grams: 2.3, product: 'Paprika, ground', level: [{ kind: 'fragments', count: 75, per: 25 }] },
  { id: 'pepper', name: 'Black pepper', serving: '1/2 tsp ground', grams: 1.2, product: 'Pepper, ground', level: [{ kind: 'fragments', count: 475, per: 50 }] },
];
export const foodById = (id) => FOODS.find((f) => f.id === id);

export const DINNERS = [
  { name: 'Spaghetti night', meal: { pasta: 1, sauce: 1, mushrooms: 1, oregano: 1 } },
  { name: 'Brunch', meal: { pancake: 1, cinnamon: 1, raspberries: 1 } },
  { name: 'Just greens', meal: { broccoli: 1, spinach: 1, pepper: 1 } },
  { name: 'Dessert for dinner', meal: { chocolate: 1, peanutbutter: 1, raisins: 1 } },
];
export const MOST = 4; // servings of one food

/** Defects at the action level in this many servings: [{ kind, count }] */
export const defects = (food, servings = 1) => food.level.map(({ kind, count, per }) => ({ kind, count: Math.round((count * food.grams * servings) / per) }));

/** Everything the label needs to know about a meal, biggest food first. */
export function tally(meal) {
  const rows = [],
    kinds = {};
  let total = 0;
  for (const food of FOODS) {
    const servings = meal[food.id];
    if (!servings) continue;
    const found = defects(food, servings),
      count = found.reduce((n, d) => n + d.count, 0);
    for (const d of found) kinds[d.kind] = (kinds[d.kind] ?? 0) + d.count;
    rows.push({ food, servings, found, count });
    total += count;
  }
  rows.sort((a, b) => b.count - a.count);
  return { rows, kinds, total };
}

/** One sentence worth repeating at the table. */
export function remark({ rows, total }) {
  if (!rows.length) return '';
  const [top] = rows,
    share = Math.round((top.count / total) * 100);
  if (rows.length === 1) return `And that’s only the ${top.food.name.toLowerCase()}.`;
  if (share >= 50) return `The ${top.food.name.toLowerCase()} alone is ${share}% of it.`;
  return `The ${top.food.name.toLowerCase()} is in first place.`;
}

// A meal fits in a link: #pasta,sauce.2,oregano
export const toHash = (meal) =>
  FOODS.filter((f) => meal[f.id])
    .map((f) => (meal[f.id] > 1 ? `${f.id}.${meal[f.id]}` : f.id))
    .join(',');
export function fromHash(hash) {
  const meal = {};
  for (const part of hash.replace(/^#/, '').split(',')) {
    const [id, n = '1'] = part.split('.');
    if (foodById(id) && /^\d+$/.test(n)) meal[id] = Math.min(MOST, Math.max(1, Number(n)));
  }
  return meal;
}
