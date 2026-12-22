const STORE = 'idea-cards-v1';
const FIRST_DEAL = 12; // cards dealt per step; the user can add more, up to the full bank of 20
const app = document.getElementById('app');
const menu = document.getElementById('menu');

// ---------- language ----------
const LANG_STORE = 'idea-cards-lang';
let lang = localStorage.getItem(LANG_STORE) || (navigator.language.startsWith('vi') ? 'vi' : 'en');

// English text is the key; vietnamese.js holds the translations.
function t(text, values = {}) {
  const found = lang === 'vi' ? VI.ui[text] || text : text;
  return found.replace(/\{(\w+)\}/g, (_, key) => values[key]);
}
const stepName = step => lang === 'vi' ? VI.steps[step.key].name : step.name;
const stepGoal = step => lang === 'vi' ? VI.steps[step.key].goal : step.goal;
function question(step, q) {
  if (lang !== 'vi') return step.questions[q];
  const [text, about, example] = VI.steps[step.key].questions[q];
  return { ...step.questions[q], text, about, example };
}
const title = idea => idea.untitled ? t('My new project') : idea.name;

function languageButton() {
  const next = lang === 'vi' ? 'en' : 'vi';
  return h('button', {
    type: 'button', className: 'plain', lang: next, onclick: () => {
      lang = next;
      localStorage.setItem(LANG_STORE, lang);
      render();
    }
  }, h('span', { 'aria-label': next === 'vi' ? 'Tiếng Việt' : 'English' }, next.toUpperCase()));
}

// ---------- data ----------
function load() {
  try { return JSON.parse(localStorage.getItem(STORE)) || []; }
  catch { return []; }
}
let ideas = load();

function save() {
  try { localStorage.setItem(STORE, JSON.stringify(ideas)); }
  catch { alert('This browser could not save your work. Download a backup from the home page.'); }
}

function shuffle(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Without a target user and a problem, step 1 first helps the user look around for them.
const needsFocus = idea => !idea.who || !idea.problem;
const pool = (step, lookAround) => step.questions.map((_, i) => i).filter(i => !!step.questions[i].lookAround === lookAround);

function deal(step, lookAround, count, seen = []) {
  const all = pool(step, lookAround);
  const always = all.filter(i => step.questions[i].always);
  const rest = all.filter(i => !always.includes(i));
  // Questions not seen in the last round come first; the dealt cards keep the bank's natural order.
  const fresh = shuffle(rest.filter(i => !seen.includes(i)));
  const again = shuffle(rest.filter(i => seen.includes(i)));
  return [...always, ...fresh, ...again].slice(0, count).sort((a, b) => a - b).map(newCard);
}

function newRound(idea, previous) {
  const round = {};
  STEPS.forEach(step => {
    const lookAround = step.key === 'empathize' && needsFocus(idea);
    round[step.key] = deal(step, lookAround, FIRST_DEAL, previous ? previous[step.key].map(c => c.q) : []);
  });
  return round;
}

function createIdea(name, who, problem, untitled = false) {
  const idea = { id: Date.now().toString(36), name, who, problem, untitled };
  idea.rounds = [newRound(idea)];
  ideas.unshift(idea);
  save();
  return idea;
}
const newCard = q => ({ q, text: '', strokes: [] });
const answered = card => card.text.trim() !== '' || card.strokes.length > 0;
const unused = (step, cards, lookAround) => pool(step, lookAround).filter(i => !cards.some(c => c.q === i));

function fillIn(idea, text) {
  const values = {
    idea: idea.untitled ? t('your idea') : `“${idea.name}”`,
    who: idea.who ? `“${idea.who}”` : t('your customer'),
    problem: idea.problem ? `“${idea.problem}”` : t('this problem')
  };
  return text.replace(/\{(\w+)\}/g, (_, key) => values[key]);
}
const questionText = (idea, step, card) => fillIn(idea, question(step, card.q).text);

// ---------- small DOM helpers ----------
function h(tag, props, ...children) {
  const el = document.createElement(tag);
  Object.entries(props || {}).forEach(([k, v]) => {
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k in el && k !== 'list') el[k] = v;
    else el.setAttribute(k, v);
  });
  el.append(...children.flat().filter(c => c !== null && c !== undefined && c !== false));
  return el;
}
function svg(tag, attrs, ...children) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
  el.append(...children);
  return el;
}
const doodle = name => svg('svg', { viewBox: '0 0 64 64', 'aria-hidden': 'true' }, svg('path', { d: DOODLES[name] }));
// Several doodles side by side on a wavy ground line, e.g. scene('person clock').
function scene(names) {
  const list = names.split(' ');
  const width = list.length * 84;
  const ground = `M2 72${' q10 -5 21 0 t21 0'.repeat(list.length * 2)}`;
  return svg('svg', { viewBox: `0 0 ${width} 78`, class: 'scene', 'aria-hidden': 'true' },
    ...list.map((name, i) => svg('path', { d: DOODLES[name], transform: `translate(${i * 84 + 10} 2) rotate(${i % 2 ? 3 : -3} 32 32)` })),
    svg('path', { d: ground, 'stroke-width': 1.6 }));
}
const button = (text, onclick, className = '') => h('button', { type: 'button', className, onclick }, text);
const go = path => { location.hash = path; };
const bar = (done, total) => {
  const fill = h('i');
  fill.style.width = `${(done / total) * 100}%`;
  return h('div', { className: 'bar', 'aria-hidden': 'true' }, fill);
};

function download(name, type, content) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  h('a', { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ---------- screens ----------
function home() {
  const restore = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: restoreBackup });
  return h('div', { className: 'stack' },
    h('h1', { className: 'lead' }, t('Turn a rough thought into a business idea, one card at a time.')),
    button(t('+ I have an idea'), () => go('/new'), 'dark'),
    button(t('No idea yet? Start from zero'), () => go(`/idea/${createIdea('My new project', '', '', true).id}`)),
    ideas.map(idea => {
      const cards = Object.values(idea.rounds.at(-1)).flat();
      const done = cards.filter(answered).length;
      return h('button', { type: 'button', className: 'card', onclick: () => go(`/idea/${idea.id}`) },
        h('div', {},
          h('h3', {}, title(idea)),
          h('p', { className: 'soft' }, t('Round {round} · {done} of {total} cards', { round: idea.rounds.length, done, total: cards.length })),
          bar(done, cards.length)));
    }),
    h('div', { className: 'row' },
      ideas.length > 0 && button(t('Download backup'), () => download('idea-cards-backup.json', 'application/json', JSON.stringify(ideas)), 'plain'),
      button(t('Restore backup'), () => restore.click(), 'plain'),
      restore),
    h('p', { className: 'soft' }, t('Your ideas are saved only in this browser.')));
}

function validBackup(data) {
  return Array.isArray(data) && data.every(idea =>
    idea && typeof idea.id === 'string' && /^[a-z0-9]+$/.test(idea.id) &&
    ['name', 'who', 'problem'].every(k => typeof idea[k] === 'string') &&
    Array.isArray(idea.rounds) && idea.rounds.length > 0 &&
    idea.rounds.every(round => round && STEPS.every(step =>
      Array.isArray(round[step.key]) && round[step.key].length > 0 && round[step.key].every(c =>
        c && step.questions[c.q] && typeof c.text === 'string' && Array.isArray(c.strokes) &&
        c.strokes.every(s => Array.isArray(s) && s.every(Number.isFinite))))));
}

async function restoreBackup(event) {
  const file = event.target.files[0];
  if (!file) return;
  let data = null;
  try { data = JSON.parse(await file.text()); } catch { /* reported below */ }
  if (!validBackup(data)) return alert('That file is not an Idea Cards backup.');
  const ids = new Set(data.map(i => i.id));
  const clash = ideas.filter(i => ids.has(i.id)).length;
  if (clash && !confirm(t('Replace {n} idea(s) here with the backup version?', { n: clash }))) return;
  ideas = [...data, ...ideas.filter(i => !ids.has(i.id))];
  save();
  render();
}

const field = (label, name, placeholder, required, value = '') =>
  h('label', {}, label, h('input', { name, placeholder, required, value, maxLength: 80, autocomplete: 'off' }));

function newIdea() {
  return h('form', {
    className: 'stack',
    onsubmit: event => {
      event.preventDefault();
      const data = new FormData(event.target);
      const get = k => data.get(k).trim();
      if (!get('name')) return;
      const idea = createIdea(get('name'), get('who'), get('problem'));
      location.replace(`#/idea/${idea.id}`);
    }
  },
    h('div', {}, button(t('← Home'), () => go('/'), 'plain')),
    h('h1', {}, t('New idea')),
    h('p', { className: 'soft' }, t('A few rough words are enough. Not sure who it is for or what the problem is? Leave it blank and step 1 will help you find out.')),
    field(t('Give it a name'), 'name', t('Lunch box club'), true),
    field(t('Who is it for? (optional)'), 'who', t('busy office workers'), false),
    field(t('What is the problem? (optional)'), 'problem', t('no time for a healthy lunch'), false),
    h('button', { type: 'submit', className: 'dark' }, t('Deal my cards')));
}

// Choose (or change) the target user and the problem.
function focus(idea) {
  const step = STEPS[0];
  const cards = idea.rounds.at(-1).empathize;
  const notes = cards.filter(c => step.questions[c.q].lookAround && answered(c)).reverse();
  return h('form', {
    className: 'stack',
    onsubmit: event => {
      event.preventDefault();
      const data = new FormData(event.target);
      const get = k => data.get(k).trim();
      if (!get('who') || !get('problem')) return;
      idea.who = get('who');
      idea.problem = get('problem');
      if (get('name') && get('name') !== title(idea)) { idea.name = get('name'); idea.untitled = false; }
      const understood = cards.some(c => !step.questions[c.q].lookAround);
      const first = cards.length;
      if (!understood) cards.push(...deal(step, false, 8));
      save();
      if (understood) go(`/idea/${idea.id}`);
      else openStep(idea, 0, first);
    }
  },
    h('div', {}, button(t('← All steps'), () => go(`/idea/${idea.id}`), 'plain')),
    scene('people target'),
    h('h1', {}, t('Choose your focus')),
    h('p', {}, t('Pick one group of people and one problem. It is only a first guess, and you can change it at any time.')),
    field(t('Who do you want to help?'), 'who', t('busy office workers'), true, idea.who),
    field(t('Which problem do they have?'), 'problem', t('no time for a healthy lunch'), true, idea.problem),
    field(t('Project name'), 'name', t('Lunch box club'), false, title(idea)),
    h('button', { type: 'submit', className: 'dark' }, t('Save my focus')),
    notes.length > 0 && h('h2', {}, t('What you noticed')),
    notes.map(card => answerCard(idea, step, card)));
}

function board(idea) {
  const round = idea.rounds.at(-1);
  const testStarted = round.test.some(answered);
  return h('div', { className: 'stack' },
    h('div', {}, button(t('← Home'), () => go('/'), 'plain')),
    h('h1', {}, title(idea)),
    h('p', { className: 'soft' }, t('Round {round}. Start anywhere and come back any time.', { round: idea.rounds.length })),
    h('div', { className: 'card stack' },
      h('h3', {}, t('Your focus')),
      h('p', {}, t('Who: {value}', { value: idea.who || t('not chosen yet') })),
      h('p', {}, t('Problem: {value}', { value: idea.problem || t('not chosen yet') })),
      needsFocus(idea) && h('p', { className: 'soft' }, t('Not sure? Open step 1. It helps you look around and choose.')),
      h('div', {}, button(needsFocus(idea) ? t('I know it now') : t('Change'), () => go(`/idea/${idea.id}/focus`)))),
    STEPS.map((step, i) => {
      const cards = round[step.key];
      const done = cards.filter(answered).length;
      return h('button', { type: 'button', className: 'card', onclick: () => openStep(idea, i) },
        doodle(STEP_ART[step.key]),
        h('div', {},
          h('h3', {}, `${i + 1}. ${stepName(step)}`),
          h('p', { className: 'soft' }, i === 0 && needsFocus(idea) ? t('Look around, find a problem and choose who to help.') : stepGoal(step)),
          bar(done, cards.length),
          h('p', { className: 'soft' }, t('{done} of {total} cards', { done, total: cards.length }))));
    }),
    button(t('See my summary'), () => go(`/idea/${idea.id}/summary`), 'dark'),
    h('div', {},
      h('button', {
        type: 'button', disabled: !testStarted, onclick: () => {
          if (!confirm(t('Start a new round? Your answers so far stay in the summary.'))) return;
          idea.rounds.push(newRound(idea, round));
          save();
          render();
        }
      }, t('Start round {round}', { round: idea.rounds.length + 1 })),
      !testStarted && h('p', { className: 'soft' }, t('Answer a Test card to open the next round.'))),
    h('div', {}, button(t('Delete idea'), () => {
      if (!confirm(t('Delete “{name}” and all its answers? This cannot be undone.', { name: title(idea) }))) return;
      ideas = ideas.filter(i => i !== idea);
      save();
      go('/');
    }, 'plain')));
}

let position = 0;
let drawing = false;

function openStep(idea, stepIndex, at) {
  const cards = idea.rounds.at(-1)[STEPS[stepIndex].key];
  position = at ?? Math.max(0, cards.findIndex(c => !answered(c)));
  drawing = false;
  go(`/idea/${idea.id}/step/${stepIndex + 1}`);
}

function deck(idea, stepIndex) {
  const step = STEPS[stepIndex];
  const cards = idea.rounds.at(-1)[step.key];
  position = Math.min(position, cards.length - 1);
  const card = cards[position];
  const { about, example, art, lookAround = false, always } = question(step, card.q);
  const choosing = stepIndex === 0 && needsFocus(idea);
  const twoParts = cards.some(c => step.questions[c.q].lookAround);
  const goal = !twoParts ? stepGoal(step) : lookAround ? t('Part 1: look around and choose a problem.') : t('Part 2: understand the people you chose.');
  const last = position === cards.length - 1;
  const spare = unused(step, cards, choosing); // for adding cards
  const swaps = always ? [] : unused(step, cards, lookAround);
  const move = by => { position += by; drawing = false; render(); };

  const swap = h('button', {
    type: 'button', className: 'plain', disabled: answered(card) || !swaps.length, onclick: () => {
      cards[position] = newCard(shuffle(swaps)[0]);
      save();
      render();
    }
  }, t('Swap question'));
  const changed = () => { swap.disabled = answered(card) || !swaps.length; save(); };

  const answer = drawing ? pad(card, changed) : h('textarea', {
    value: card.text, 'aria-label': t('Your answer'), placeholder: t('Write anything. Messy is fine.'),
    oninput: event => { card.text = event.target.value; changed(); }
  });
  const mode = (text, value) => h('button', {
    type: 'button', className: drawing === value ? 'on' : '', 'aria-pressed': String(drawing === value),
    onclick: () => { drawing = value; render(); }
  }, text);

  return h('div', { className: 'stack' },
    h('div', { className: 'row between' },
      button(t('← All steps'), () => go(`/idea/${idea.id}`), 'plain'),
      h('span', {}, t('Card {n} of {total}', { n: position + 1, total: cards.length }))),
    h('div', {}, h('h3', {}, `${stepIndex + 1}. ${stepName(step)}`), h('p', { className: 'soft' }, goal)),
    h('div', { className: 'pile' },
      h('div', { className: 'card stack' },
        scene(art),
        h('h2', {}, questionText(idea, step, card)),
        h('p', { className: 'about' }, fillIn(idea, about)),
        h('details', {}, h('summary', {}, t('See an example')), h('p', {}, example)),
        h('div', { className: 'row' }, mode(t('Write'), false), mode(t('Draw'), true)),
        answer,
        h('div', {}, swap))),
    h('div', { className: 'row between' },
      h('button', { type: 'button', disabled: position === 0, onclick: () => move(-1) }, t('← Back')),
      !last ? button(t('Next →'), () => move(1), 'dark')
        : choosing ? button(t('Choose my focus →'), () => go(`/idea/${idea.id}/focus`), 'dark')
        : stepIndex < STEPS.length - 1
          ? button(t('Go to {name} →', { name: stepName(STEPS[stepIndex + 1]) }), () => openStep(idea, stepIndex + 1), 'dark')
          : button(t('See my summary →'), () => go(`/idea/${idea.id}/summary`), 'dark')),
    last && spare.length > 0 && button(t('+ Add {n} more questions', { n: Math.min(4, spare.length) }), () => {
      cards.push(...shuffle(spare).slice(0, 4).map(newCard));
      save();
      move(1);
    }));
}

// ---------- drawing ----------
// A stroke is a flat list of x,y numbers on a 400 x 300 sheet.
const line = stroke => svg('polyline', { points: stroke.join(' ') });

function pad(card, changed) {
  const sheet = svg('svg', { viewBox: '0 0 400 300', class: 'pad', role: 'img', 'aria-label': t('Drawing area') }, ...card.strokes.map(line));
  let stroke = null, shape = null, pointer = null;
  const point = event => {
    const box = sheet.getBoundingClientRect();
    return [Math.round((event.clientX - box.left) / box.width * 400), Math.round((event.clientY - box.top) / box.height * 300)];
  };
  sheet.addEventListener('pointerdown', event => {
    if (stroke) return;
    event.preventDefault();
    pointer = event.pointerId;
    sheet.setPointerCapture(pointer);
    const p = point(event);
    stroke = [...p, ...p]; // doubled so that a single tap leaves a dot
    shape = line(stroke);
    sheet.append(shape);
  });
  sheet.addEventListener('pointermove', event => {
    if (!stroke || event.pointerId !== pointer) return;
    stroke.push(...point(event));
    shape.setAttribute('points', stroke.join(' '));
  });
  const finish = event => {
    if (!stroke || event.pointerId !== pointer) return;
    card.strokes.push(stroke);
    stroke = null;
    changed();
  };
  sheet.addEventListener('pointerup', finish);
  sheet.addEventListener('pointercancel', finish);

  const redraw = () => { sheet.replaceChildren(...card.strokes.map(line)); changed(); };
  return h('div', { className: 'stack' }, sheet,
    h('div', { className: 'row' },
      button(t('Undo'), () => { card.strokes.pop(); redraw(); }),
      button(t('Clear'), () => {
        if (card.strokes.length && confirm(t('Clear this drawing?'))) { card.strokes = []; redraw(); }
      })));
}

// ---------- summary ----------
const answerCard = (idea, step, card) => h('div', { className: 'card stack' },
  h('h3', {}, questionText(idea, step, card)),
  card.text.trim() && h('p', { className: 'answer' }, card.text.trim()),
  card.strokes.length > 0 && svg('svg', { viewBox: '0 0 400 300', class: 'sketch', role: 'img', 'aria-label': t('Your drawing') }, ...card.strokes.map(line)));

function summary(idea) {
  const text = [`# ${title(idea)}`, idea.who && t('For: {value}', { value: idea.who }), idea.problem && t('Problem: {value}', { value: idea.problem })].filter(Boolean);
  const sections = [];
  idea.rounds.forEach((round, r) => STEPS.forEach(step => {
    const cards = round[step.key].filter(answered);
    if (!cards.length) return;
    const heading = t('Round {round}: {name}', { round: r + 1, name: stepName(step) });
    text.push(`\n## ${heading}`);
    sections.push(h('h2', {}, heading));
    cards.forEach(card => {
      text.push(`\n### ${questionText(idea, step, card)}`, card.text.trim());
      if (card.strokes.length) text.push(t('(This card has a drawing. Print the summary to keep it.)'));
      sections.push(answerCard(idea, step, card));
    });
  }));
  return h('div', { className: 'stack' },
    h('div', { className: 'noprint' }, button(t('← All steps'), () => go(`/idea/${idea.id}`), 'plain')),
    h('h1', {}, title(idea)),
    idea.who && h('p', {}, t('For: {value}', { value: idea.who })),
    idea.problem && h('p', {}, t('Problem: {value}', { value: idea.problem })),
    sections.length ? h('div', { className: 'row noprint' },
      button(t('Print or save PDF'), () => window.print(), 'dark'),
      button(t('Download text'), () => download('idea-summary.md', 'text/markdown', text.join('\n'))))
      : h('p', { className: 'soft' }, t('Nothing here yet. Answer a card and it will appear.')),
    sections);
}

// ---------- menu, guide and music ----------
const ICONS = { play: 'M20 12l31 20-31 21z', pause: 'M22 13v38M42 13v38', next: 'M13 14l25 18-25 18zM49 14v37' };
const iconButton = (icon, label, onclick) => h('button', { type: 'button', className: 'icon', 'aria-label': label, title: label, onclick },
  svg('svg', { viewBox: '0 0 64 64', 'aria-hidden': 'true' }, svg('path', { d: ICONS[icon] })));
const playButton = index => {
  const on = music.playing && music.index === index;
  return iconButton(on ? 'pause' : 'play', `${t(on ? 'Pause' : 'Play')}: ${SONGS[index].title}`, () => music.toggle(index));
};

function renderMenu() {
  const focused = [...menu.querySelectorAll('button')].indexOf(document.activeElement);
  const page = location.hash.split('/')[1];
  const tab = (text, path) => {
    const el = button(text, () => go(`/${path}`), 'plain');
    if (page === path) el.setAttribute('aria-current', 'page');
    return el;
  };
  menu.replaceChildren(h('div', { className: 'menu' },
    h('nav', { className: 'row between' },
      button(t('Idea Cards'), () => go('/'), 'plain brand'),
      h('div', { className: 'row' }, tab(t('How to use'), 'guide'), tab(t('Music'), 'music'), languageButton())),
    ...(music.index < 0 ? [] : [h('div', { className: 'row player' },
      playButton(music.index), h('span', { role: 'status' }, music.failed ? t('This song could not be loaded.') : SONGS[music.index].title), iconButton('next', t('Next song'), () => music.next()))])));
  if (focused >= 0) menu.querySelectorAll('button')[focused]?.focus();
}
// Redraw only the menu while someone is answering a card, so their typing is never interrupted.
music.onchange = () => location.hash.startsWith('#/music') ? render() : renderMenu();

const goBack = () => h('div', {}, button(t('← Go back'), () => history.length > 1 ? history.back() : go('/'), 'plain'));

function guide() {
  return h('div', { className: 'stack' }, goBack(),
    h('h1', {}, t('How to use')),
    GUIDE[lang].map(part => h('section', { className: 'card stack' },
      scene(part.art),
      h('h2', {}, part.title),
      h('ul', {}, part.lines.map(text => h('li', {}, text))),
      part.music && h('div', {}, button(t('Open the playlist'), () => go('/music'))))),
    button(t('Start thinking'), () => go('/'), 'dark'));
}

const link = (text, href) => h('a', { href, target: '_blank', rel: 'noopener' }, text);

function playlist() {
  return h('div', { className: 'stack' }, goBack(),
    h('h1', {}, t('Music to think with')),
    h('p', { className: 'soft' }, t('Ten pieces without words, two for each step. They keep playing while you work.')),
    h('label', {}, t('Volume'), h('input', {
      type: 'range', min: 0, max: 1, step: 0.05, value: music.volume, oninput: event => music.setVolume(Number(event.target.value))
    })),
    h('ol', { className: 'songs' }, SONGS.map((song, i) => h('li', { className: music.index === i ? 'current' : '' },
      playButton(i),
      h('div', {}, h('h3', {}, `${i + 1}. ${song.title}`),
        h('p', { className: 'soft' }, `${stepName(STEPS.find(s => s.key === song.step))} · ${song[lang]}`))))),
    h('div', { className: 'card stack' },
      h('h2', {}, t('Music credits')),
      h('p', {}, t('All ten pieces: Kevin MacLeod'), ' (', link('incompetech.com', 'https://incompetech.com/'), ')'),
      h('p', {}, t('“Gymnopedie No. 1” was composed by Erik Satie.')),
      h('p', {}, t('Licensed under'), ' ', link('Creative Commons: By Attribution 4.0', 'https://creativecommons.org/licenses/by/4.0/'))));
}

// ---------- router ----------
function render() {
  document.documentElement.lang = lang;
  document.title = t('Idea Cards');
  const [, page, id, view, number] = location.hash.replace(/^#/, '').split('/');
  const idea = page === 'idea' && ideas.find(i => i.id === id);
  const stepIndex = Number(number) - 1;
  let screen;
  if (page === 'new') screen = newIdea();
  else if (page === 'guide') screen = guide();
  else if (page === 'music') screen = playlist();
  else if (idea && view === 'step' && STEPS[stepIndex]) screen = deck(idea, stepIndex);
  else if (idea && view === 'focus') screen = focus(idea);
  else if (idea && view === 'summary') screen = summary(idea);
  else if (idea) screen = board(idea);
  else screen = home();
  app.replaceChildren(screen);
  renderMenu();
}
window.addEventListener('hashchange', () => { render(); scrollTo(0, 0); });
// Another tab changed the data: use its version so neither tab overwrites the other with old answers.
window.addEventListener('storage', event => { if (event.key === STORE) { ideas = load(); render(); } });
render();
