const STORE = 'idea-cards-v1';
const FIRST_DEAL = 12; // cards dealt per step; the user can add more, up to the full bank of 20
const app = document.getElementById('app');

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

// ---------- data ----------
function load() {
  try { return JSON.parse(localStorage.getItem(STORE)) || []; }
  catch { return []; }
}
let ideas = load();
const ALL_TOOLS = Object.values(TOOLS).flat();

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
const blank = () => ({ text: '', strokes: [] });
// Tool sheets are stored per round, next to the cards: idea.tools[round][tool id].
const toolSheet = (idea, tool) => ((idea.tools ||= {})[idea.rounds.length - 1] ||= {})[tool.id] ||= { boxes: tool.en.boxes.map(blank) };
const toolStarted = (idea, tool, round = idea.rounds.length - 1) => !!idea.tools?.[round]?.[tool.id]?.boxes.some(answered);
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
// The old screen ignores taps until the new one is drawn, so a double tap cannot act twice.
const go = path => {
  app.inert = location.hash !== `#${path}`;
  location.hash = path;
};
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

// ---------- shared pieces ----------
const ICONS = {
  play: 'M20 12l31 20-31 21z', pause: 'M22 13v38M42 13v38', next: 'M13 14l25 18-25 18zM49 14v37',
  back: 'M40 11L18 32l22 21', forward: 'M24 11l22 21-22 21', more: 'M13 32h.1M32 32h.1M51 32h.1',
  note: 'M24 48V15l27-6v33M24 48c0 10-15 10-15 1s15-9 15-1M51 42c0 10-15 10-15 1s15-9 15-1', check: 'M11 34l14 14 28-33'
};
const icon = name => svg('svg', { viewBox: '0 0 64 64', 'aria-hidden': 'true' }, svg('path', { d: ICONS[name] || DOODLES[name] }));
const iconButton = (name, label, onclick, disabled = false) =>
  h('button', { type: 'button', className: 'icon', 'aria-label': label, title: label, disabled, onclick }, icon(name));
const link = (text, href) => h('a', { href, target: '_blank', rel: 'noopener' }, text);
const soft = text => h('p', { className: 'soft' }, text);

const playButton = index => {
  const on = music.playing && music.index === index;
  return iconButton(on ? 'pause' : 'play', `${t(on ? 'Pause' : 'Play')}: ${SONGS[index].title}`, () => music.toggle(index));
};
const musicSlot = () => h('span', { className: 'slot' }, music.index >= 0 && playButton(music.index));

// Every screen is: a top bar, one body that fits the space, and actions within reach of the thumb.
function page({ heading, back, action, body, actions, tabs = true }) {
  return [
    h('header', { className: 'top noprint' },
      back ? iconButton('back', t('Go back'), back) : null,
      h('h1', {}, heading), musicSlot(), action),
    h('div', { className: 'body' }, body),
    actions && h('div', { className: 'actions noprint' }, actions),
    tabs && tabBar()
  ].filter(Boolean);
}

function tabBar() {
  const here = location.hash.split('/')[1] || '';
  const tab = (path, name, text) => {
    const el = h('button', { type: 'button', onclick: () => go(`/${path}`) }, icon(name), text);
    if (path === here || (path === '' && !['guide', 'music', 'credits'].includes(here))) el.setAttribute('aria-current', 'page');
    return el;
  };
  const next = lang === 'vi' ? 'en' : 'vi';
  return h('nav', { className: 'tabs noprint' },
    tab('', 'bulb', t('Ideas')), tab('guide', 'question', t('Guide')), tab('music', 'note', t('Music')),
    h('button', {
      type: 'button', lang: next, onclick: () => {
        lang = next;
        localStorage.setItem(LANG_STORE, lang);
        render();
      }
    }, h('b', {}, next.toUpperCase()), next === 'vi' ? 'Tiếng Việt' : 'English'));
}

// Swipe sideways, or use the arrows.
function carousel(items) {
  const track = h('div', { className: 'track', tabIndex: 0 }, items.map(item => h('div', { className: 'slide' }, item)));
  if (items.length < 2) return track;
  const count = h('span', { role: 'status' });
  const slide = by => track.scrollBy({ left: by * track.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  const left = iconButton('back', t('Previous'), () => slide(-1)), right = iconButton('forward', t('Next'), () => slide(1));
  const mark = () => {
    const at = track.clientWidth ? Math.round(track.scrollLeft / track.clientWidth) : 0;
    count.textContent = `${at + 1} / ${items.length}`;
    left.disabled = at === 0;
    right.disabled = at === items.length - 1;
  };
  track.addEventListener('scroll', mark, { passive: true });
  mark();
  return [track, h('div', { className: 'pager noprint' }, left, count, right)];
}

// ---------- ideas ----------
const roundOf = idea => idea.rounds.at(-1);
const doneIn = cards => cards.filter(answered).length;
const nextStep = idea => STEPS.findIndex(step => roundOf(idea)[step.key].some(card => !answered(card)));

function home() {
  const slides = ideas.map(idea => {
    const cards = Object.values(roundOf(idea)).flat();
    return h('button', { type: 'button', className: 'card fit idea', onclick: () => go(`/idea/${idea.id}`) },
      scene(`${STEP_ART[STEPS[Math.max(0, nextStep(idea))].key]} pencil`),
      h('h2', {}, title(idea)),
      idea.who && h('p', { className: 'clamp' }, t('For: {value}', { value: idea.who })),
      idea.problem && h('p', { className: 'clamp' }, t('Problem: {value}', { value: idea.problem })),
      soft(t('Round {round} · {done} of {total} cards', { round: idea.rounds.length, done: doneIn(cards), total: cards.length })),
      bar(doneIn(cards), cards.length),
      h('strong', {}, t('Open →')));
  });
  return page({
    heading: t('Idea Cards'),
    action: iconButton('more', t('Backup'), () => go('/backup')),
    body: slides.length ? carousel(slides) : h('div', { className: 'card fit middle' },
      scene('thought bulb rocket'),
      h('h2', {}, t('Turn a rough thought into a business idea, one card at a time.')),
      soft(t('First time here? Open the guide below.'))),
    actions: [button(t('Start from zero'), () => go(`/idea/${createIdea('My new project', '', '', true).id}`)),
      button(t('I have an idea'), () => go('/new'), 'dark')]
  });
}

function backup() {
  const restore = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: restoreBackup });
  return page({
    heading: t('Backup'), back: () => go('/'),
    body: h('div', { className: 'card fit middle' }, scene('shield box'),
      h('p', {}, t('Your ideas are saved only in this browser.')),
      soft(t('Download a backup to keep them safe or to move them to another device.')),
      h('button', { type: 'button', disabled: !ideas.length, onclick: () => download('idea-cards-backup.json', 'application/json', JSON.stringify(ideas)) }, t('Download backup')),
      button(t('Restore backup'), () => restore.click()), restore)
  });
}

function validBackup(data) {
  return Array.isArray(data) && data.every(idea =>
    idea && typeof idea.id === 'string' && /^[a-z0-9]+$/.test(idea.id) &&
    ['name', 'who', 'problem'].every(k => typeof idea[k] === 'string') &&
    Array.isArray(idea.rounds) && idea.rounds.length > 0 &&
    idea.rounds.every(round => round && STEPS.every(step =>
      Array.isArray(round[step.key]) && round[step.key].length > 0 && round[step.key].every(c =>
        validAnswer(c) && step.questions[c.q]))) && validTools(idea.tools));
}
const isObject = value => !!value && typeof value === 'object' && !Array.isArray(value);
const validAnswer = c => isObject(c) && typeof c.text === 'string' && Array.isArray(c.strokes) &&
  c.strokes.every(s => Array.isArray(s) && s.every(Number.isFinite));
const validTools = tools => tools === undefined || isObject(tools) && Object.values(tools).every(round =>
  isObject(round) && Object.entries(round).every(([id, sheet]) => {
    const tool = ALL_TOOLS.find(x => x.id === id);
    return tool && isObject(sheet) && Array.isArray(sheet.boxes) && sheet.boxes.length === tool.en.boxes.length &&
      sheet.boxes.every(validAnswer) && (sheet.spark === undefined || !!SPARKS.en[sheet.spark]);
  }));

async function restoreBackup(event) {
  const file = event.target.files[0];
  if (!file) return;
  let data = null;
  try { data = JSON.parse(await file.text()); } catch { /* reported below */ }
  if (!validBackup(data)) return alert(t('That file is not an Idea Cards backup.'));
  const ids = new Set(data.map(i => i.id));
  const clash = ideas.filter(i => ids.has(i.id)).length;
  if (clash && !confirm(t('Replace {n} idea(s) here with the backup version?', { n: clash }))) return;
  ideas = [...data, ...ideas.filter(i => !ids.has(i.id))];
  save();
  go('/');
}

// One question per screen, so the keyboard never hides the field.
let draft = null;
function wizard({ heading, leave, steps, done, finish }) {
  draft ||= { at: 0, values: Object.fromEntries(steps.map(s => [s.name, s.value || ''])) };
  const step = steps[draft.at];
  const last = draft.at === steps.length - 1;
  const turn = by => {
    draft.at += by;
    render();
    app.querySelector('input')?.focus();
  };
  return page({
    heading: `${heading} ${draft.at + 1}/${steps.length}`, tabs: false,
    back: () => draft.at ? turn(-1) : leave(),
    body: h('form', {
      onsubmit: event => {
        event.preventDefault();
        if (step.required && !draft.values[step.name].trim()) return app.querySelector('input').focus();
        if (last) done(Object.fromEntries(Object.entries(draft.values).map(([k, v]) => [k, v.trim()])));
        else turn(1);
      }
    },
      step.content || [scene(step.art), h('label', {}, h('span', { className: 'ask' }, step.label), h('input', {
        placeholder: step.placeholder, maxLength: 80, autocomplete: 'off', value: draft.values[step.name],
        enterKeyHint: last ? 'done' : 'next', oninput: event => { draft.values[step.name] = event.target.value; }
      })), step.hint && soft(step.hint)],
      h('button', { type: 'submit', className: 'dark last' }, last ? finish : t('Next →')))
  });
}

function newIdea() {
  const hint = t('Not sure? Leave it empty. Step 1 will help you find out.');
  return wizard({
    heading: t('New idea'), leave: () => go('/'), finish: t('Deal my cards'),
    steps: [
      { name: 'name', art: 'bulb pencil', label: t('Give it a name'), placeholder: t('Lunch box club'), hint: t('A few rough words are enough.'), required: true },
      { name: 'who', art: 'people heart', label: t('Who is it for?'), placeholder: t('busy office workers'), hint },
      { name: 'problem', art: 'sad question', label: t('What is the problem?'), placeholder: t('no time for a healthy lunch'), hint }
    ],
    done: v => {
      app.inert = true;
      location.replace(`#/idea/${createIdea(v.name, v.who, v.problem).id}`);
    }
  });
}

// Choose (or change) the target user and the problem.
function focus(idea) {
  const step = STEPS[0];
  const cards = roundOf(idea).empathize;
  const notes = cards.filter(c => step.questions[c.q].lookAround && answered(c)).reverse();
  return wizard({
    heading: t('Your focus'), leave: () => go(`/idea/${idea.id}`), finish: t('Save my focus'),
    steps: [
      ...(notes.length ? [{ name: 'notes', content: [h('p', {}, t('Read what you noticed. Then choose one group of people and one problem.')), carousel(notes.map(card => answerCard(idea, step, card)))].flat() }] : []),
      { name: 'who', art: 'people target', label: t('Who do you want to help?'), placeholder: t('busy office workers'), value: idea.who, required: true, hint: t('It is only a first guess. You can change it at any time.') },
      { name: 'problem', art: 'sad target', label: t('Which problem do they have?'), placeholder: t('no time for a healthy lunch'), value: idea.problem, required: true },
      { name: 'name', art: 'flag pencil', label: t('Project name'), placeholder: t('Lunch box club'), value: title(idea) }
    ],
    done: v => {
      idea.who = v.who;
      idea.problem = v.problem;
      if (v.name && v.name !== title(idea)) { idea.name = v.name; idea.untitled = false; }
      const understood = cards.some(c => !step.questions[c.q].lookAround);
      const first = cards.length;
      if (!understood) cards.push(...deal(step, false, 8));
      save();
      if (understood) go(`/idea/${idea.id}`);
      else openStep(idea, 0, first);
    }
  });
}

function board(idea) {
  const upNext = nextStep(idea);
  return page({
    heading: title(idea), back: () => go('/'),
    action: iconButton('more', t('More'), () => go(`/idea/${idea.id}/more`)),
    body: [
      h('button', { type: 'button', className: 'focus', onclick: () => go(`/idea/${idea.id}/focus`) },
        h('span', { className: 'line' }, t('Who: {value}', { value: idea.who || t('not chosen yet') })),
        h('span', { className: 'line' }, t('Problem: {value}', { value: idea.problem || t('not chosen yet') }))),
      h('div', { className: 'steps' }, STEPS.map((step, i) => {
        const cards = roundOf(idea)[step.key];
        return h('button', { type: 'button', className: i === upNext ? 'step now' : 'step', onclick: () => openStep(idea, i) },
          doodle(STEP_ART[step.key]),
          h('div', {}, h('h2', {}, `${i + 1}. ${stepName(step)}`), bar(doneIn(cards), cards.length)),
          h('span', {}, `${doneIn(cards)}/${cards.length}`));
      }))
    ],
    actions: [button(t('Summary'), () => go(`/idea/${idea.id}/summary`)),
      upNext >= 0 && button(t('Continue →'), () => openStep(idea, upNext), 'dark')]
  });
}

const startRound = idea => button(t('Start round {round}', { round: idea.rounds.length + 1 }), () => {
  idea.rounds.push(newRound(idea, roundOf(idea)));
  save();
  go(`/idea/${idea.id}`);
});

function more(idea) {
  const round = roundOf(idea);
  const testStarted = round.test.some(answered);
  return page({
    heading: title(idea), back: () => go(`/idea/${idea.id}`),
    body: h('div', { className: 'card fit middle' }, scene('loop flag'),
      h('h2', {}, t('Round {round}', { round: idea.rounds.length })),
      soft(testStarted ? t('A new round gives you fresh questions. Your answers so far stay in the summary.') : t('Answer a Test card to open the next round.')),
      testStarted && startRound(idea),
      button(t('Change who or problem'), () => go(`/idea/${idea.id}/focus`)),
      button(t('Delete idea'), () => {
        if (!confirm(t('Delete “{name}” and all its answers? This cannot be undone.', { name: title(idea) }))) return;
        ideas = ideas.filter(i => i !== idea);
        save();
        go('/');
      }, 'plain'))
  });
}

// ---------- cards ----------
// A card has two sides: the question in front, the answer on the back.
let position = 0;
let answering = false, drawing = false, showExample = false, dealt = true;

function openStep(idea, stepIndex, at) {
  const cards = roundOf(idea)[STEPS[stepIndex].key];
  position = at ?? Math.max(0, cards.findIndex(c => !answered(c)));
  answering = drawing = showExample = false;
  dealt = true;
  go(`/idea/${idea.id}/step/${stepIndex + 1}`);
}

// The back of a card, also used for the boxes of a tool.
function answerSide(ask, card, placeholder, redraw) {
  const mode = (text, value) => h('button', {
    type: 'button', className: drawing === value ? 'dark' : '', 'aria-pressed': String(drawing === value),
    onclick: () => { drawing = value; redraw(); }
  }, text);
  return h('div', { className: 'card answerside' },
    h('p', { className: 'ask small' }, ask),
    h('div', { className: 'modes' }, mode(t('Write'), false), mode(t('Draw'), true)),
    drawing ? pad(card, save) : h('textarea', {
      value: card.text, 'aria-label': t('Your answer'), placeholder,
      oninput: event => { card.text = event.target.value; save(); }
    }));
}

function deck(idea, stepIndex) {
  const step = STEPS[stepIndex];
  const cards = roundOf(idea)[step.key];
  position = Math.max(0, Math.min(position, cards.length)); // one past the last card is the closing card
  const card = cards[position];
  const choosing = stepIndex === 0 && needsFocus(idea);
  const move = by => {
    position += by;
    answering = drawing = showExample = false;
    dealt = true;
    render();
  };
  const turn = back => { answering = back; render(); if (back && !drawing) app.querySelector('textarea').focus(); };
  const deckPage = (body, actions) => page({
    heading: `${stepIndex + 1}. ${stepName(step)}`, back: () => answering ? turn(false) : go(`/idea/${idea.id}`), tabs: false,
    action: !answering && button(t('Tools'), () => go(`/idea/${idea.id}/tools/${stepIndex + 1}`), 'plain'),
    body: [h('div', { className: 'ticks' }, cards.map((c, i) => h('i', { className: `${answered(c) ? 'full' : ''} ${i === position ? 'now' : ''}` })),
      card && h('span', {}, `${position + 1}/${cards.length}`)), body],
    actions
  });
  const animate = dealt ? ' dealt' : '';
  dealt = false;

  if (!card) {
    const spare = unused(step, cards, choosing);
    const [text, onward] = choosing ? [t('Choose my focus →'), () => go(`/idea/${idea.id}/focus`)]
      : stepIndex < STEPS.length - 1 ? [t('Go to {name} →', { name: stepName(STEPS[stepIndex + 1]) }), () => openStep(idea, stepIndex + 1)]
        : [t('See my summary →'), () => go(`/idea/${idea.id}/summary`)];
    return deckPage(h('div', { className: 'pile' }, h('div', { className: `card fit middle${animate}` },
      scene(`${STEP_ART[step.key]} flag`),
      h('h2', {}, t('That was the last card.')),
      soft(t('{done} of {total} cards answered.', { done: doneIn(cards), total: cards.length })),
      spare.length > 0 && button(t('+ Add {n} more questions', { n: Math.min(4, spare.length) }), () => {
        cards.push(...shuffle(spare).slice(0, 4).map(newCard));
        save();
        move(0);
      }),
      button(t('Try a thinking tool'), () => go(`/idea/${idea.id}/tools/${stepIndex + 1}`)),
      step.key === 'test' && cards.some(answered) && startRound(idea))), [iconButton('back', t('Previous card'), () => move(-1)), button(text, onward, 'dark')]);
  }

  const { about, example, art, lookAround = false, always } = question(step, card.q);
  const ask = questionText(idea, step, card);

  if (answering) {
    return deckPage(answerSide(ask, card, t('Write anything. Messy is fine.'), () => turn(true)), [button(t('Done'), () => turn(false)), button(t('Next card →'), () => move(1), 'dark')]);
  }

  const swaps = always ? [] : unused(step, cards, lookAround);
  const tool = ALL_TOOLS.find(x => x.id === TOOL_FOR[step.key][card.q]);
  const twoParts = cards.some(c => step.questions[c.q].lookAround);
  const front = h('div', { className: `card fit${animate}` },
    drawScene(art),
    twoParts && soft(lookAround ? t('Part 1: look around and choose a problem.') : t('Part 2: understand the people you chose.')),
    h('h2', {}, ask),
    showExample ? h('p', { className: 'example' }, h('b', {}, t('Example: ')), example) : h('p', {}, fillIn(idea, about)),
    h('button', { type: 'button', className: 'toolhint', onclick: () => openTool(idea, tool) },
      icon(toolStarted(idea, tool) ? 'check' : 'puzzle'), h('span', {}, t('Tool: {name}', { name: tool[lang].name }))),
    h('div', { className: 'foot' },
      button(showExample ? t('Hide example') : t('See an example'), () => { showExample = !showExample; render(); }, 'plain'),
      answered(card) ? h('span', { className: 'stamp' }, icon('check'), t('Answered'))
        : swaps.length > 0 && button(t('Swap question'), () => {
          cards[position] = newCard(shuffle(swaps)[0]);
          save();
          move(0);
        }, 'plain')));
  onSwipe(front, by => { if (position + by >= 0) move(by); });
  return deckPage(h('div', { className: 'pile' }, front), [
    iconButton('back', t('Previous card'), () => move(-1), position === 0),
    button(answered(card) ? t('Edit my answer') : t('Answer'), () => { drawing = !card.text && card.strokes.length > 0; turn(true); }, 'dark'),
    iconButton('forward', t('Next card'), () => move(1))
  ]);
}

// ---------- thinking tools ----------
let toolBack = null; // the screen that opened the tool
let box = null; // the open box of a tool, or null for the whole sheet
let timer = null; // { id, end } while a timed tool is running

function openTool(idea, tool) {
  toolBack = location.hash.slice(1);
  drawing = false;
  go(`/idea/${idea.id}/tool/${tool.id}`);
}

function tools(idea, stepIndex) {
  const step = STEPS[stepIndex];
  return page({
    heading: t('Tools: {name}', { name: stepName(step) }), back: () => go(`/idea/${idea.id}/step/${stepIndex + 1}`), tabs: false,
    body: h('div', { className: 'steps' }, TOOLS[step.key].map(tool =>
      h('button', { type: 'button', className: 'step tool', onclick: () => openTool(idea, tool) },
        icon(tool.art.split(' ')[0]),
        h('div', {}, h('h2', {}, tool[lang].name), soft(tool[lang].what)),
        toolStarted(idea, tool) && h('span', { role: 'img', 'aria-label': t('Started') }, icon('check')))))
  });
}

function clockText(tool) {
  if (timer?.id !== tool.id) return `▶ ${tool.timer}:00`;
  const left = Math.max(0, Math.ceil((timer.end - Date.now()) / 1000));
  return left ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : t('Time’s up!');
}
setInterval(() => {
  const clock = app.querySelector('.clock');
  const tool = clock && ALL_TOOLS.find(x => x.id === clock.dataset.tool);
  if (tool && clock.textContent !== clockText(tool)) clock.textContent = clockText(tool);
}, 250);

// A tool is one sheet of boxes. Tap a box to fill it in.
function toolPage(idea, tool) {
  const words = tool[lang];
  const sheet = toolSheet(idea, tool);
  const stepIndex = STEPS.findIndex(step => TOOLS[step.key].includes(tool));
  const open = i => {
    box = i;
    if (i !== null) drawing = sheet.boxes[i].strokes.length > 0 ? !sheet.boxes[i].text : !!tool.draw && !sheet.boxes[i].text;
    show();
  };
  const show = () => { render(); if (box !== null && !drawing) app.querySelector('textarea').focus(); };
  const clock = tool.timer && h('button', {
    type: 'button', className: 'clock', 'aria-label': t('Timer: {n} minutes. Tap to start again.', { n: tool.timer }),
    onclick: event => {
      timer = { id: tool.id, end: Date.now() + tool.timer * 60000 };
      event.currentTarget.textContent = clockText(tool);
    }
  }, clockText(tool));
  if (clock) clock.dataset.tool = tool.id;
  const deal = () => {
    const others = SPARKS.en.map((_, i) => i).filter(i => i !== sheet.spark);
    sheet.spark = shuffle(others)[0];
    save();
  };
  if (tool.sparks && sheet.spark === undefined) deal();
  const word = tool.sparks && SPARKS[lang][sheet.spark];

  if (box !== null) {
    const [label, prompt, example] = words.boxes[box];
    const last = box === words.boxes.length - 1;
    return page({
      heading: words.name, back: () => open(null), action: clock, tabs: false,
      body: answerSide([h('b', {}, label), ' · ', word && box === 0 ? `${word}. ` : '', fillIn(idea, prompt)], sheet.boxes[box], t('Example: ') + example, show),
      actions: [button(t('Done'), () => open(null)), !last && button(t('Next box →'), () => open(box + 1), 'dark')]
    });
  }

  const empty = sheet.boxes.findIndex(b => !answered(b));
  return page({
    heading: words.name, action: clock, tabs: false,
    back: () => go(toolBack?.startsWith(`/idea/${idea.id}/`) ? toolBack : `/idea/${idea.id}/tools/${stepIndex + 1}`),
    body: [
      h('p', { className: 'how' }, fillIn(idea, words.how)),
      word && h('div', { className: 'spark' }, h('b', {}, word),
        !sheet.boxes.some(answered) && button(t('Another word'), () => { deal(); render(); }, 'plain')),
      h('div', { className: `sheet cols${tool.cols}` }, words.boxes.map(([label, prompt], i) => {
        const filled = sheet.boxes[i];
        return h('button', { type: 'button', className: answered(filled) ? 'box filled' : 'box', onclick: () => open(i) },
          h('b', {}, label),
          filled.text.trim() ? h('span', { className: 'answer' }, filled.text.trim())
            : filled.strokes.length ? svg('svg', { viewBox: '0 0 400 300', role: 'img', 'aria-label': t('Your drawing') }, ...filled.strokes.map(line))
              : h('span', { className: 'hint' }, fillIn(idea, prompt)));
      }))
    ],
    actions: [empty < 0 ? button(t('See my summary →'), () => go(`/idea/${idea.id}/summary`), 'dark')
      : button(sheet.boxes.some(answered) ? t('Continue →') : t('Start →'), () => open(empty), 'dark')]
  });
}

function toolCard(tool, sheet, label) {
  // Several short boxes or sketches sit side by side, so the card fits one screen.
  const across = tool.cols === 1 && !sheet.boxes.some(b => b.strokes.length) ? 1 : sheet.boxes.filter(b => b.strokes.length).length > 4 ? 3 : 2;
  return h('div', { className: 'card fit' }, soft(label),
    h('h2', {}, tool[lang].name + (tool.sparks ? `: ${SPARKS[lang][sheet.spark]}` : '')),
    h('div', { className: `results across${across}` }, sheet.boxes.map((b, i) => answered(b) && h('div', {},
      h('b', {}, tool[lang].boxes[i][0]),
      b.text.trim() && h('p', { className: 'answer' }, b.text.trim()),
      b.strokes.length > 0 && svg('svg', { viewBox: '0 0 400 300', class: 'sketch', role: 'img', 'aria-label': t('Your drawing') }, ...b.strokes.map(line))))));
}

function onSwipe(el, act) {
  let from = null;
  el.addEventListener('touchstart', e => {
    const p = e.touches[0];
    // The left edge belongs to the iPhone's own "back" swipe.
    from = e.touches.length === 1 && p.clientX > 28 ? [p.clientX, p.clientY] : null;
  }, { passive: true });
  el.addEventListener('touchend', e => {
    if (!from) return;
    const dx = e.changedTouches[0].clientX - from[0], dy = e.changedTouches[0].clientY - from[1];
    from = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > 2 * Math.abs(dy)) act(dx < 0 ? 1 : -1);
  });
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
  return h('div', { className: 'drawing' }, sheet,
    h('div', { className: 'modes' },
      button(t('Undo'), () => { card.strokes.pop(); redraw(); }),
      button(t('Clear'), () => {
        if (card.strokes.length && confirm(t('Clear this drawing?'))) { card.strokes = []; redraw(); }
      })));
}

// ---------- summary ----------
const answerCard = (idea, step, card, label) => h('div', { className: 'card fit' },
  label && soft(label),
  h('h2', {}, questionText(idea, step, card)),
  card.text.trim() && h('p', { className: 'answer' }, card.text.trim()),
  card.strokes.length > 0 && svg('svg', { viewBox: '0 0 400 300', class: 'sketch', role: 'img', 'aria-label': t('Your drawing') }, ...card.strokes.map(line)));

function summary(idea) {
  const facts = [idea.who && t('For: {value}', { value: idea.who }), idea.problem && t('Problem: {value}', { value: idea.problem })].filter(Boolean);
  const text = [`# ${title(idea)}`, ...facts];
  const slides = [];
  idea.rounds.forEach((round, r) => STEPS.forEach(step => {
    const cards = round[step.key].filter(answered);
    const used = TOOLS[step.key].filter(tool => toolStarted(idea, tool, r));
    if (!cards.length && !used.length) return;
    // One round needs no round number: it would repeat the same words on every card.
    const name = `${STEPS.indexOf(step) + 1}. ${stepName(step)}`;
    const label = idea.rounds.length > 1 ? t('Round {round} · {name}', { round: r + 1, name }) : name;
    text.push(`\n## ${label}`);
    cards.forEach(card => {
      text.push(`\n### ${questionText(idea, step, card)}`, card.text.trim());
      if (card.strokes.length) text.push(t('(This card has a drawing. Print the summary to keep it.)'));
      slides.push(answerCard(idea, step, card, label));
    });
    used.forEach(tool => {
      const sheet = idea.tools[r][tool.id];
      text.push(`\n### ${tool[lang].name}${tool.sparks ? `: ${SPARKS[lang][sheet.spark]}` : ''}`);
      sheet.boxes.forEach((b, i) => { if (b.text.trim()) text.push(`- **${tool[lang].boxes[i][0]}** ${b.text.trim()}`); });
      if (sheet.boxes.some(b => b.strokes.length)) text.push(t('(This card has a drawing. Print the summary to keep it.)'));
      slides.push(toolCard(tool, sheet, label));
    });
  }));
  return page({
    heading: t('Summary'), back: () => go(`/idea/${idea.id}`),
    body: [h('div', { className: 'printonly' }, h('h1', {}, title(idea)), facts.map(fact => h('p', {}, fact))),
      slides.length ? carousel(slides) : h('div', { className: 'card fit middle' }, scene('list pencil'),
        h('p', {}, t('Nothing here yet. Answer a card or use a tool and it will appear.')))].flat(),
    actions: slides.length > 0 && [button(t('Download text'), () => download('idea-summary.md', 'text/markdown', text.join('\n'))),
      button(t('Print or PDF'), () => window.print(), 'dark')]
  });
}

// ---------- guide and music ----------
function guide() {
  return page({
    heading: t('How to use'),
    body: carousel(GUIDE[lang].map(part => h('section', { className: 'card fit' },
      scene(part.art), h('h2', {}, part.title),
      h('ul', {}, part.lines.map(text => h('li', {}, text))),
      part.music && button(t('Open the playlist'), () => go('/music')))))
  });
}

// iPhones only allow volume changes with the side buttons, so the slider would do nothing there.
const canSetVolume = (() => { const a = new Audio(); a.volume = 0.5; return a.volume === 0.5 && !/iPhone|iPad/.test(navigator.userAgent); })();

function playlist() {
  const song = SONGS[music.index];
  return page({
    heading: t('Music'),
    action: button(t('Credits'), () => go('/credits'), 'plain'),
    body: [
      h('div', { className: 'songs' }, STEPS.map(step => [h('h2', {}, stepName(step)), h('div', { className: 'pair' },
        SONGS.map((s, i) => s.step === step.key && h('button', {
          type: 'button', className: music.index === i ? 'dark' : '', onclick: () => music.toggle(i),
          'aria-label': `${t(music.playing && music.index === i ? 'Pause' : 'Play')}: ${s.title}`
        }, icon(music.playing && music.index === i ? 'pause' : 'play'), h('span', {}, s.title))))]).flat()),
      h('div', { className: 'playing' },
        h('div', {}, h('p', {}, music.failed ? t('This song could not be loaded.') : song ? song.title : t('Choose a song')),
          soft(song ? song[lang] : t('It keeps playing while you work.'))),
        song && iconButton('next', t('Next song'), () => music.next())),
      canSetVolume && h('label', { className: 'volume' }, t('Volume'), h('input', {
        type: 'range', min: 0, max: 1, step: 0.05, value: music.volume, oninput: event => music.setVolume(Number(event.target.value))
      }))
    ]
  });
}

function credits() {
  return page({
    heading: t('Music credits'), back: () => go('/music'),
    body: h('div', { className: 'card fit middle' }, scene('heart star'),
      h('p', {}, SONGS.map(song => `“${song.title}”`).join(', ')),
      h('p', {}, 'Kevin MacLeod (', link('incompetech.com', 'https://incompetech.com/'), ')'),
      h('p', {}, t('Licensed under'), ' ', link('Creative Commons: By Attribution 4.0', 'https://creativecommons.org/licenses/by/4.0/')),
      h('p', {}, t('“Gymnopedie No. 1” was composed by Erik Satie.')))
  });
}

// Redraw only the small play button while someone is answering, so their typing is never interrupted.
music.onchange = () => location.hash.startsWith('#/music') ? render() : app.querySelector('.slot')?.replaceWith(musicSlot());

// ---------- fitting the screen ----------
// Shrink the text of a card a little until everything fits. Only extreme cases still scroll inside the card.
function fitCards() {
  app.querySelectorAll('.fit').forEach(card => {
    for (let size = 1; size >= 0.75; size -= 0.04) {
      card.style.setProperty('--s', size);
      if (card.scrollHeight <= card.clientHeight + 1) break;
    }
  });
  fitBoxes();
}
// Show as many whole lines as each box of a tool has room for.
function fitBoxes() {
  app.querySelectorAll('.box span').forEach(span => {
    const room = span.parentElement.getBoundingClientRect().bottom - 8 - span.getBoundingClientRect().top;
    span.style.webkitLineClamp = Math.max(1, Math.floor(room / parseFloat(getComputedStyle(span).lineHeight)));
  });
}
// Safari's toolbars and the keyboard change the visible height, so follow it exactly.
function fitScreen() {
  const view = window.visualViewport;
  if (!view || view.scale > 1.01) return;
  const root = document.documentElement;
  root.style.setProperty('--h', `${view.height}px`);
  root.style.setProperty('--top', `${view.offsetTop}px`);
  root.classList.toggle('typing', view.height < 480 && !!document.activeElement?.matches('input, textarea'));
  fitCards();
}
window.visualViewport?.addEventListener('resize', fitScreen);
window.visualViewport?.addEventListener('scroll', fitScreen);

// ---------- router ----------
function render() {
  document.documentElement.lang = lang;
  document.title = t('Idea Cards');
  const [, where, id, view, number] = location.hash.replace(/^#/, '').split('/');
  const idea = where === 'idea' && ideas.find(i => i.id === id);
  const stepIndex = Number(number) - 1;
  const pages = { new: newIdea, guide, music: playlist, credits, backup };
  const views = { summary, focus, more };
  let screen;
  if (Object.hasOwn(pages, where)) screen = pages[where]();
  else if (idea && view === 'step' && STEPS[stepIndex]) screen = deck(idea, stepIndex);
  else if (idea && view === 'tools' && STEPS[stepIndex]) screen = tools(idea, stepIndex);
  else if (idea && view === 'tool' && ALL_TOOLS.some(x => x.id === number)) screen = toolPage(idea, ALL_TOOLS.find(x => x.id === number));
  else if (idea && Object.hasOwn(views, view)) screen = views[view](idea);
  else screen = idea ? board(idea) : home();
  app.replaceChildren(...screen);
  app.inert = false;
  fitScreen();
  fitCards();
}
window.addEventListener('hashchange', () => { draft = box = null; render(); });
// Another tab changed the data: use its version so neither tab overwrites the other with old answers.
window.addEventListener('storage', event => { if (event.key === STORE) { ideas = load(); render(); } });
render();
document.fonts?.ready.then(fitCards);
