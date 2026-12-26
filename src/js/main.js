import { FOODS, DINNERS, MOST, tally, remark, toHash, fromHash, defects } from './foods.js';
import { createPlate } from './plate/index.js';
import { drawIcon } from './plate/food.js';
import { grams, kindName } from './label.js';
import { picture } from './share.js';
import { tick, unlock, toggleSound, soundOn } from './sound.js';

const $ = (s) => document.querySelector(s);
const el = (tag, props = {}, ...kids) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids);
  return n;
};
let meal = fromHash(location.hash);

const plate = createPlate($('#plate'), {
  onland(_, total) {
    $('#count').textContent = total;
    tick();
  },
});

function set(next) {
  meal = next;
  const hash = toHash(meal);
  try {
    history.replaceState(null, '', hash ? '#' + hash : location.pathname + location.search);
  } catch {
    /* some previews don't allow it */
  }
  plate.serve(meal);
  render();
}
function add(id, n) {
  const next = { ...meal },
    now = (next[id] ?? 0) + n;
  if (now <= 0) delete next[id];
  else next[id] = Math.min(MOST, now);
  set(next);
}

function render() {
  const result = tally(meal),
    { rows, kinds, total } = result,
    any = rows.length > 0;
  document.body.classList.toggle('empty', !any);
  $('#count').textContent = plate.landed();
  $('#remark').textContent = remark(result);
  for (const b of document.querySelectorAll('.food')) {
    const n = meal[b.dataset.id] ?? 0;
    b.classList.toggle('on', n > 0);
    b.querySelector('.times').textContent = n > 1 ? `×${n}` : '';
  }
  for (const b of document.querySelectorAll('[data-dinner]')) b.ariaPressed = String(toHash(DINNERS[b.dataset.dinner].meal) === toHash(meal));
  $('#many').textContent = any ? `${rows.length} ${rows.length === 1 ? 'food' : 'foods'} on the plate` : 'Nothing on the plate yet';
  $('#size').textContent = `${any ? 1 : 0} dinner${any ? '' : 's'} (${grams(rows)}g)`;
  $('#total').textContent = any ? `${total}+` : '0';
  $('#rows').replaceChildren(
    ...rows.map((r) => {
      const step = (sign, n, disabled) =>
        el('button', {
          type: 'button',
          textContent: sign,
          disabled,
          ariaLabel: `${n > 0 ? 'More' : 'Less'} ${r.food.name.toLowerCase()}`,
          onclick: () => {
            unlock();
            add(r.food.id, n);
          },
        });
      return el(
        'li',
        {},
        el('span', {}, el('b', { textContent: r.food.name }), ` ${r.servings > 1 ? `${r.servings} × ` : ''}${r.food.serving}`),
        el('span', { className: 'steps' }, step('−', -1), step('+', 1, r.servings >= MOST)),
        el('b', { className: 'n', textContent: r.count }),
      );
    }),
  );
  $('#kinds').replaceChildren(
    ...Object.entries(kinds)
      .sort((a, b) => b[1] - a[1])
      .map(([kind, n]) => el('li', {}, el('span', { textContent: kindName(kind, n) }), el('span', { className: 'n', textContent: n }))),
  );
}

let timer;
function say(message) {
  $('#toast').textContent = message;
  clearTimeout(timer);
  timer = setTimeout(() => {
    $('#toast').textContent = '';
  }, 3500);
}

for (const food of FOODS) {
  const b = el(
    'button',
    { type: 'button', className: 'food', title: `${food.name}, ${food.serving}` },
    drawIcon(food.id, 112),
    el('span', { textContent: food.name }),
    el('span', { className: 'times' }),
  );
  b.dataset.id = food.id;
  b.onclick = () => {
    unlock();
    if ((meal[food.id] ?? 0) >= MOST) return say(`That’s enough ${food.name.toLowerCase()}.`);
    add(food.id, 1);
  };
  $('#foods').append(b);
}
DINNERS.forEach((dinner, i) => {
  const b = el('button', {
    type: 'button',
    textContent: dinner.name,
    onclick: () => {
      unlock();
      set({ ...dinner.meal });
    },
  });
  b.dataset.dinner = i;
  $('#dinners').append(b);
});
$('#clear').onclick = () => set({});
$('#sound').onclick = () => {
  unlock();
  $('#sound').ariaPressed = String(toggleSound());
  $('#sound').textContent = soundOn() ? 'Sound on' : 'Sound off';
};

$('#save').onclick = async () => {
  try {
    const file = new File([await picture(plate, tally(meal))], 'bug-facts.png', { type: 'image/png' });
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) return await navigator.share({ files: [file] });
    const a = el('a', { href: URL.createObjectURL(file), download: file.name });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    say('Picture saved.');
  } catch (e) {
    if (e.name !== 'AbortError') say('Couldn’t make the picture. Try again.');
  }
};
$('#link').onclick = async () => {
  try {
    await navigator.clipboard.writeText(location.href);
    say('Link copied. It opens with this same dinner.');
  } catch {
    say('Copy the address from your browser’s bar.');
  }
};

for (const f of FOODS)
  $('#sources').append(
    el(
      'tr',
      {},
      el('td', { textContent: f.product }),
      el('td', { textContent: f.level.map((l) => `${l.count} ${kindName(l.kind, l.count).toLowerCase()} in ${l.per} g`).join(', plus ') }),
      el('td', { textContent: `${f.serving} (${f.grams} g)` }),
      el('td', {
        textContent: defects(f)
          .map((d) => d.count)
          .join(' + '),
      }),
    ),
  );

addEventListener('hashchange', () => {
  const next = fromHash(location.hash);
  if (toHash(next) !== toHash(meal)) set(next);
});
render();
document.fonts.ready.then(() => plate.serve(meal));
