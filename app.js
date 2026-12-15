(() => {
'use strict';
const DATA = window.SG_DATA;
const KEY = 'sprachgefuehl.v1';
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const today = () => fmt(new Date());
const addDays = (ds, n) => { const [y, m, d] = ds.split('-').map(Number); return fmt(new Date(y, m - 1, d + n)); };
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const INTERVALS = [0, 1, 2, 4, 8, 16];

const CATS = {
  de: [['R', 'Redewendungen'], ['D', 'Reimdoppelungen'], ['P', 'Paarformeln'], ['F', 'Fremdwörter']],
  en: [['I', 'Idioms'], ['C', 'Collocations'], ['P', 'Polished phrases']]
};
const REG = { de: { u: 'umgangssprachlich', n: 'neutral', g: 'gehoben' }, en: { c: 'casual', n: 'neutral', f: 'formal' } };
const T = {
  de: {
    lang: 'de', tabs: ['Heute', 'Üben', 'Bibliothek'], modeName: 'Deutsch',
    h1: 'Klingen wie ein Muttersprachler.',
    sub: 'Redewendungen, Reimdoppelungen, Paarformeln und Fremdwörter – kurz geübt, wiederholt im richtigen Abstand.',
    due: 'fällig', fresh: 'neu heute', todayGoal: 'Heute', streak: 'Serie', days: d => d === 1 ? '1 Tag' : d + ' Tage',
    startReview: 'Wiederholung starten', reviewDone: 'Für heute ist alles wiederholt.', practiceMore: 'Trotzdem eine Runde üben',
    phraseOfDay: 'Ausdruck des Tages', progress: 'Fortschritt', learned: 'sicher', seen: 'gesehen', of: 'von',
    exercises: 'Übungen', ex: {
      review: ['Tägliche Wiederholung', 'Fällige Karten und neue Ausdrücke, gemischte Übungsformen'],
      cards: ['Karteikarten', 'Ausdruck sehen, umdrehen, ehrlich bewerten'],
      quiz: ['Quiz', 'Bedeutung ↔ Ausdruck, vier Antworten'],
      upgrade: ['Aufwerten', 'Schlichten Satz durch einen idiomatischen ersetzen'],
      gap: ['Lückentext', 'Die fehlende Wendung im Beispielsatz finden']
    },
    filter: 'Kategorien', all: 'Alle', favs: '★ Favoriten', settings: 'Einstellungen', goal: 'Tagesziel (Antworten)', newPer: 'Neue Ausdrücke pro Tag',
    reset: 'Fortschritt in diesem Modus zurücksetzen', resetQ: 'Fortschritt im Modus Deutsch wirklich löschen?',
    search: 'Suchen: Ausdruck, Bedeutung, Englisch …', results: n => n + (n === 1 ? ' Eintrag' : ' Einträge'),
    meaning: 'Bedeutung', example: 'Beispiel', origin: 'Herkunft', other: 'Englisch', register: 'Register', plain: 'Schlicht gesagt',
    tapFlip: 'Tippen zum Umdrehen', again: 'Nochmal', knew: 'Gewusst', next: 'Weiter', finish: 'Ergebnis',
    qMeaning: 'Was bedeutet …', qExpr: 'Welcher Ausdruck passt?', qUp: 'Wie sagt das ein Muttersprachler?', qGap: 'Welche Wendung fehlt?',
    correct: 'Richtig.', wrong: 'Nicht ganz. Richtig ist:', level: (b, due) => 'Stufe ' + b + '/5' + (due ? ' · fällig ' + due : ''), newItem: 'Noch nicht geübt',
    doneTitle: 'Runde fertig', doneLine: (k, n) => k + ' von ' + n + ' richtig', again2: 'Noch eine Runde', close: 'Fertig',
    empty: 'Keine Einträge für diese Auswahl.', speak: 'Vorlesen', fav: 'Favorit', noUp: 'Für diese Auswahl gibt es keine Sätze zum Aufwerten.',
    dateFmt: ds => ds.split('-').reverse().join('.'), note: 'Dein Fortschritt bleibt nur auf diesem Gerät gespeichert.'
  },
  en: {
    lang: 'en', tabs: ['Today', 'Practice', 'Library'], modeName: 'English · Native Polish',
    h1: 'Sound like a seasoned native.',
    sub: 'Idioms, collocations and polished phrasing – short drills, spaced repetition, a German equivalent for every entry.',
    due: 'due', fresh: 'new today', todayGoal: 'Today', streak: 'Streak', days: d => d === 1 ? '1 day' : d + ' days',
    startReview: 'Start review', reviewDone: 'You are all caught up for today.', practiceMore: 'Practise a round anyway',
    phraseOfDay: 'Phrase of the day', progress: 'Progress', learned: 'solid', seen: 'seen', of: 'of',
    exercises: 'Exercises', ex: {
      review: ['Daily review', 'Due cards plus new phrases, mixed drill types'],
      cards: ['Flashcards', 'See the phrase, flip, rate yourself honestly'],
      quiz: ['Quiz', 'Meaning ↔ phrase, four options'],
      upgrade: ['Upgrade', 'Replace a plain sentence with a native-sounding one'],
      gap: ['Fill the gap', 'Find the missing phrase in the example']
    },
    filter: 'Categories', all: 'All', favs: '★ Favourites', settings: 'Settings', goal: 'Daily goal (answers)', newPer: 'New phrases per day',
    reset: 'Reset progress in this mode', resetQ: 'Really delete your English progress?',
    search: 'Search: phrase, meaning, German …', results: n => n + (n === 1 ? ' entry' : ' entries'),
    meaning: 'Meaning', example: 'Example', origin: 'Origin', other: 'German', register: 'Register', plain: 'Plain version',
    tapFlip: 'Tap to flip', again: 'Again', knew: 'Knew it', next: 'Next', finish: 'Results',
    qMeaning: 'What does this mean?', qExpr: 'Which phrase fits?', qUp: 'How would a polished native say it?', qGap: 'Which phrase is missing?',
    correct: 'Correct.', wrong: 'Not quite. The answer is:', level: (b, due) => 'Level ' + b + '/5' + (due ? ' · due ' + due : ''), newItem: 'Not practised yet',
    doneTitle: 'Round complete', doneLine: (k, n) => k + ' of ' + n + ' correct', again2: 'Another round', close: 'Done',
    empty: 'No entries for this selection.', speak: 'Read aloud', fav: 'Favourite', noUp: 'No upgrade sentences for this selection.',
    dateFmt: ds => { const [y, m, d] = ds.split('-'); return d + '/' + m; }, note: 'Your progress is stored on this device only.'
  }
};

function fresh() { return { v: 1, mode: 'de', srs: {}, fav: {}, days: {}, goal: 15, newPer: 8, cats: { de: [], en: [] }, favOnly: false, lib: { q: '', cat: '' } }; }
function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) return Object.assign(fresh(), s); } catch (e) {} return fresh(); }
let S = load();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const t = () => T[S.mode];
const items = () => DATA[S.mode];
const byId = {}; for (const m of ['de', 'en']) for (const it of DATA[m]) byId[it.id] = it;
const catName = c => (CATS[S.mode].find(x => x[0] === c) || [, c])[1];
const plainEx = e => e.replace(/[{}]/g, '');
const markEx = e => esc(e).replace(/\{(.+?)\}/g, '<mark>$1</mark>');
const part = e => (e.match(/\{(.+?)\}/) || [, ''])[1];

function dayRec(ds) { ds = ds || today(); return S.days[ds] || (S.days[ds] = { n: 0, k: 0, nde: 0, nen: 0 }); }
function streak() {
  let n = 0, d = today();
  const met = ds => (S.days[ds] && S.days[ds].n >= S.goal);
  if (!met(d)) d = addDays(d, -1);
  while (met(d)) { n++; d = addDays(d, -1); }
  return n;
}
function pool(kind) {
  const cats = S.cats[S.mode];
  let p = items().filter(it => !cats.length || cats.includes(it.c));
  if (S.favOnly) p = p.filter(it => S.fav[it.id]);
  if (kind === 'upgrade') p = p.filter(it => it.p);
  return p;
}
const isDue = it => S.srs[it.id] && S.srs[it.id].due <= today();
function newAllowance() { return Math.max(0, S.newPer - (dayRec()['n' + S.mode] || 0)); }
function dueItems(p) { return p.filter(isDue).sort((a, b) => S.srs[a.id].due.localeCompare(S.srs[b.id].due) || S.srs[a.id].b - S.srs[b.id].b); }
function newItems(p) { return p.filter(it => !S.srs[it.id]).sort((a, b) => hash(a.id + 'sg') - hash(b.id + 'sg')); }

function answer(id, ok) {
  const isNew = !S.srs[id];
  const r = S.srs[id] || { b: 0, due: today(), n: 0, k: 0 };
  r.n++;
  if (ok) { r.k++; r.b = Math.min(5, r.b + 1); r.due = addDays(today(), INTERVALS[r.b]); }
  else { r.b = 1; r.due = today(); }
  S.srs[id] = r;
  const d = dayRec(); d.n++; if (ok) d.k++; if (isNew) d['n' + S.mode] = (d['n' + S.mode] || 0) + 1;
  save();
}

/* ---------- session ---------- */
let SES = null;
function pickTypes(kind, it) {
  if (kind === 'cards') return 'card';
  if (kind === 'quiz') return Math.random() < .5 ? 'mcx' : 'mcm';
  if (kind === 'upgrade') return 'up';
  if (kind === 'gap') return 'gap';
  if (!S.srs[it.id]) return 'card';
  const opts = ['mcx', 'mcm', 'gap', 'card']; if (it.p) opts.push('up', 'up');
  return opts[Math.floor(Math.random() * opts.length)];
}
function startSession(kind, force) {
  const p = pool(kind);
  if (!p.length) { toast(kind === 'upgrade' ? t().noUp : t().empty); return; }
  const N = 12;
  let list;
  if (kind === 'review' && !force) {
    list = dueItems(p).slice(0, N);
    if (list.length < N) list = list.concat(newItems(p).slice(0, Math.min(newAllowance(), N - list.length)));
    if (!list.length) { toast(t().reviewDone); return; }
  } else {
    const due = shuffle(dueItems(p)), unseen = newItems(p), rest = shuffle(p.filter(it => !isDue(it) && S.srs[it.id])).sort((a, b) => S.srs[a.id].b - S.srs[b.id].b);
    list = []; const seen = new Set();
    for (const it of [...due.slice(0, 6), ...unseen.slice(0, 4), ...rest, ...unseen.slice(4)]) { if (list.length >= 10) break; if (!seen.has(it.id)) { seen.add(it.id); list.push(it); } }
    list = shuffle(list);
  }
  SES = { kind, q: list.map(it => ({ id: it.id, type: pickTypes(kind, it) })), i: 0, k: 0, n: 0, retried: new Set(), answered: false };
  $('#ses').classList.add('show'); document.body.classList.add('noscroll');
  renderQ();
}
function distract(it, field, n) {
  const all = items().filter(x => x.id !== it.id);
  const same = shuffle(all.filter(x => x.c === it.c)), other = shuffle(all.filter(x => x.c !== it.c));
  const val = x => field === 'gap' ? part(x.e) : x[field];
  const out = [], used = new Set([val(it).toLowerCase()]);
  for (const x of [...same, ...other]) { const v = val(x); if (!v || used.has(v.toLowerCase())) continue; used.add(v.toLowerCase()); out.push(v); if (out.length >= n) break; }
  return out;
}
function renderQ() {
  const L = t(), q = SES.q[SES.i], it = byId[q.id];
  SES.answered = false;
  $('#ses-bar').style.width = (SES.i / SES.q.length * 100) + '%';
  $('#ses-count').textContent = (SES.i + 1) + ' / ' + SES.q.length;
  const head = '<div class="q-meta"><span class="tag">' + esc(catName(it.c)) + '</span><span class="tag ghost">' + esc(REG[S.mode][it.r]) + '</span></div>';
  let h = '';
  if (q.type === 'card') {
    h = head + '<button class="flip" id="flip" data-act="flip"><div class="flip-front"><div class="big-x">' + esc(it.x) + '</div><div class="muted small">' + L.tapFlip + '</div></div></button><div id="after"></div>';
  } else {
    let prompt, opts, correct, field = 'x';
    if (q.type === 'mcm') { prompt = '<div class="eyebrow">' + L.qMeaning + '</div><div class="big-x">' + esc(it.x) + '</div>'; field = 'm'; correct = it.m; }
    else if (q.type === 'mcx') { prompt = '<div class="eyebrow">' + L.qExpr + '</div><div class="prompt">' + esc(it.m) + '</div>'; correct = it.x; }
    else if (q.type === 'up') { prompt = '<div class="eyebrow">' + L.qUp + '</div><div class="plain">' + esc(it.p) + '</div>'; correct = it.x; }
    else { prompt = '<div class="eyebrow">' + L.qGap + '</div><div class="prompt gapline">' + esc(it.e).replace(/\{(.+?)\}/, '<span class="blank">______</span>') + '</div>'; field = 'gap'; correct = part(it.e); }
    opts = shuffle([correct, ...distract(it, field, 3)]);
    SES.correct = correct;
    h = head + prompt + '<div class="opts">' + opts.map((o, i) => '<button class="opt" data-act="opt" data-i="' + i + '">' + esc(o) + '</button>').join('') + '</div><div id="after"></div>';
    SES.opts = opts;
  }
  $('#ses-body').innerHTML = h;
  $('#ses-body').scrollTop = 0;
}
function afterHTML(it, ok, showVerdict) {
  const L = t();
  return (showVerdict ? '<div class="verdict ' + (ok ? 'ok' : 'no') + '">' + (ok ? L.correct : L.wrong + ' <b>' + esc(it.x) + '</b>') + '</div>' : '') +
    '<div class="card mini">' + detailBody(it, true) + '</div>';
}
function doFlip() {
  const L = t(), q = SES.q[SES.i], it = byId[q.id];
  if (SES.answered) return; SES.answered = true;
  $('#flip').classList.add('flipped'); $('#flip').disabled = true;
  $('#after').innerHTML = afterHTML(it, true, false) + '<div class="rate"><button class="btn btn-ghost" data-act="rate" data-ok="0">' + L.again + '</button><button class="btn btn-primary" data-act="rate" data-ok="1">' + L.knew + '</button></div>';
}
function record(ok) {
  const q = SES.q[SES.i];
  answer(q.id, ok); SES.n++; if (ok) SES.k++;
  if (!ok && !SES.retried.has(q.id)) { SES.retried.add(q.id); SES.q.push({ id: q.id, type: 'card', retry: true }); }
}
function choose(i) {
  if (SES.answered) return; SES.answered = true;
  const it = byId[SES.q[SES.i].id], ok = SES.opts[i] === SES.correct;
  document.querySelectorAll('#ses-body .opt').forEach((b, j) => { b.disabled = true; if (SES.opts[j] === SES.correct) b.classList.add('right'); else if (j === i) b.classList.add('wrongc'); });
  record(ok);
  $('#after').innerHTML = afterHTML(it, ok, true) + '<button class="btn btn-primary btn-block" data-act="next">' + (SES.i + 1 < SES.q.length ? t().next : t().finish) + '</button>';
  $('#after').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
function next() {
  SES.i++;
  if (SES.i >= SES.q.length) return finish();
  renderQ();
}
function finish() {
  const L = t();
  $('#ses-bar').style.width = '100%';
  const d = dayRec();
  $('#ses-body').innerHTML = '<div class="done"><div class="done-badge">' + SES.k + '/' + SES.n + '</div><h2>' + L.doneTitle + '</h2><p class="muted">' + L.doneLine(SES.k, SES.n) + '</p>' +
    '<div class="done-stats"><div><b>' + Math.min(d.n, S.goal) + '/' + S.goal + '</b><span>' + L.todayGoal + '</span></div><div><b>' + L.days(streak()) + '</b><span>' + L.streak + '</span></div></div>' +
    '<div class="stack"><button class="btn btn-primary btn-block" data-act="again" data-kind="' + SES.kind + '">' + L.again2 + '</button><button class="btn btn-ghost btn-block" data-act="close">' + L.close + '</button></div></div>';
  $('#ses-count').textContent = '';
}
function closeSession() { SES = null; $('#ses').classList.remove('show'); document.body.classList.remove('noscroll'); render(); }

/* ---------- views ---------- */
function detailBody(it, compact) {
  const L = t(), r = S.srs[it.id];
  return (compact ? '<div class="d-x">' + esc(it.x) + '</div>' : '') +
    '<div class="d-row"><span class="d-k">' + L.meaning + '</span><p>' + esc(it.m) + '</p></div>' +
    '<div class="d-row"><span class="d-k">' + L.example + '</span><p class="exs">' + markEx(it.e) + '</p></div>' +
    (it.p && !compact ? '<div class="d-row"><span class="d-k">' + L.plain + '</span><p class="muted">' + esc(it.p) + '</p></div>' : '') +
    '<div class="d-row"><span class="d-k">' + L.other + '</span><p class="other">' + esc(it.q) + '</p></div>' +
    '<div class="d-row"><span class="d-k">' + L.origin + '</span><p class="muted">' + esc(it.o) + '</p></div>' +
    (compact ? '' : '<div class="d-row"><span class="d-k">' + L.register + '</span><p>' + esc(REG[S.mode][it.r]) + ' · ' + esc(catName(it.c)) + '</p></div><p class="small muted lvl">' + (r ? L.level(r.b, L.dateFmt(r.due)) : L.newItem) + '</p>');
}
function openDetail(id) {
  const L = t(), it = byId[id];
  $('#sheet-body').innerHTML = '<div class="sheet-head"><h2>' + esc(it.x) + '</h2><div class="sheet-acts"><button class="icon-btn" data-act="speak" data-id="' + id + '" aria-label="' + L.speak + '">' + ICON.speak + '</button><button class="icon-btn fav ' + (S.fav[id] ? 'on' : '') + '" data-act="fav" data-id="' + id + '" aria-label="' + L.fav + '">' + ICON.star + '</button></div></div>' + detailBody(it, false);
  $('#sheet').classList.add('show'); document.body.classList.add('noscroll');
}
function closeSheet() { $('#sheet').classList.remove('show'); if (!SES) document.body.classList.remove('noscroll'); }

const ICON = {
  star: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" fill="currentColor"/></svg>',
  speak: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
  flame: '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M12 2c1 3.5 5 6 5 11a5 5 0 0 1-10 0c0-2.5 1.2-4 2.5-5.5.2 1.6 1 2.6 2 3 .6-2.6.5-5.5.5-8.5z" fill="currentColor"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  practice: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/></svg>',
  library: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM8 7h7M8 11h5"/></svg>'
};

function route() { const h = (location.hash || '#home').slice(1); return ['home', 'practice', 'library'].includes(h) ? h : (h === 'today' ? 'home' : 'home'); }
function render() {
  const L = t(), r = route();
  document.documentElement.lang = L.lang;
  document.title = S.mode === 'de' ? 'Sprachgefühl – idiomatisches Deutsch' : 'Sprachgefühl – Native Polish';
  document.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('on', b.dataset.mode === S.mode));
  const tabs = ['home', 'practice', 'library'];
  document.querySelectorAll('.tabbar a, .topnav a').forEach(a => { const i = tabs.indexOf(a.dataset.tab); a.classList.toggle('on', a.dataset.tab === r); const l = a.querySelector('span'); if (l) l.textContent = L.tabs[i]; else a.textContent = L.tabs[i]; });
  $('#mode-name').textContent = L.modeName;
  $('#app').innerHTML = r === 'home' ? viewHome() : r === 'practice' ? viewPractice() : viewLibrary();
  if (r === 'library') { const inp = $('#libq'); if (inp && document.activeElement !== inp && S._focusLib) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); } }
}
function catChips(sel, act, withAll, favChip) {
  const L = t();
  return '<div class="chips">' + (withAll ? '<button class="chip ' + (!sel.length ? 'on' : '') + '" data-act="' + act + '" data-c="">' + L.all + '</button>' : '') +
    CATS[S.mode].map(([c, n]) => '<button class="chip ' + (sel.includes(c) ? 'on' : '') + '" data-act="' + act + '" data-c="' + c + '">' + n + '</button>').join('') +
    (favChip ? '<button class="chip ' + (favChip.on ? 'on' : '') + '" data-act="' + favChip.act + '">' + L.favs + '</button>' : '') + '</div>';
}
function viewHome() {
  const L = t(), all = items(), p = pool('review');
  const due = dueItems(p).length, nw = Math.min(newAllowance(), newItems(p).length), d = dayRec();
  const pct = Math.min(100, Math.round(d.n / S.goal * 100));
  const potd = all[hash(today() + S.mode) % all.length];
  const stats = CATS[S.mode].map(([c, n]) => { const xs = all.filter(it => it.c === c); const solid = xs.filter(it => S.srs[it.id] && S.srs[it.id].b >= 3).length; const seen = xs.filter(it => S.srs[it.id]).length;
    return '<div class="stat"><div class="stat-top"><span>' + n + '</span><span class="muted small">' + solid + ' ' + L.learned + ' · ' + seen + ' ' + L.seen + ' · ' + xs.length + '</span></div><div class="bar"><i style="width:' + (seen / xs.length * 100) + '%" class="seen"></i><i style="width:' + (solid / xs.length * 100) + '%"></i></div></div>'; }).join('');
  return '<section class="hero"><div class="eyebrow">' + esc(L.modeName) + '</div><h1>' + L.h1 + '</h1><p class="muted">' + L.sub + '</p></section>' +
    '<div class="card today-card"><div class="today-top"><div class="ring" style="--p:' + pct + '"><span>' + Math.min(d.n, S.goal) + '<small>/' + S.goal + '</small></span></div><div class="today-nums"><div><b>' + due + '</b> ' + L.due + '</div><div><b>' + nw + '</b> ' + L.fresh + '</div><div class="streak">' + ICON.flame + ' ' + L.streak + ': <b>' + L.days(streak()) + '</b></div></div></div>' +
    (due + nw > 0 ? '<button class="btn btn-primary btn-block" data-act="start" data-kind="review">' + L.startReview + '</button>' : '<p class="muted small center">' + L.reviewDone + '</p><button class="btn btn-ghost btn-block" data-act="start" data-kind="review" data-force="1">' + L.practiceMore + '</button>') + '</div>' +
    '<div class="section-h"><h3>' + L.phraseOfDay + '</h3></div><button class="card potd" data-act="detail" data-id="' + potd.id + '"><div class="potd-x">' + esc(potd.x) + '</div><p>' + esc(potd.m) + '</p><p class="exs small">' + markEx(potd.e) + '</p><p class="small other">' + L.other + ': ' + esc(potd.q) + '</p></button>' +
    '<div class="section-h"><h3>' + L.exercises + '</h3></div>' + exGrid() +
    '<div class="section-h"><h3>' + L.progress + '</h3></div><div class="card stack">' + stats + '</div><p class="small muted center foot">' + L.note + '</p>';
}
function exGrid() {
  const L = t();
  return '<div class="exgrid">' + ['cards', 'quiz', 'upgrade', 'gap'].map(k => '<button class="card ex" data-act="start" data-kind="' + k + '"><b>' + L.ex[k][0] + '</b><span class="muted small">' + L.ex[k][1] + '</span></button>').join('') + '</div>';
}
function viewPractice() {
  const L = t(), p = pool('review');
  return '<section class="hero"><div class="eyebrow">' + esc(L.modeName) + '</div><h1>' + L.tabs[1] + '</h1></section>' +
    '<div class="section-h"><h3>' + L.filter + '</h3><span class="muted small">' + L.results(p.length) + '</span></div>' + catChips(S.cats[S.mode], 'pcat', true, { on: S.favOnly, act: 'pfav' }) +
    '<button class="card ex wide" data-act="start" data-kind="review"><b>' + L.ex.review[0] + '</b><span class="muted small">' + L.ex.review[1] + ' · ' + dueItems(p).length + ' ' + L.due + '</span></button>' + exGrid() +
    '<div class="section-h"><h3>' + L.settings + '</h3></div><div class="card stack"><div class="set"><span>' + L.goal + '</span><div class="seg">' + [10, 15, 25].map(v => '<button class="' + (S.goal === v ? 'on' : '') + '" data-act="goal" data-v="' + v + '">' + v + '</button>').join('') + '</div></div>' +
    '<div class="set"><span>' + L.newPer + '</span><div class="seg">' + [5, 8, 12].map(v => '<button class="' + (S.newPer === v ? 'on' : '') + '" data-act="newper" data-v="' + v + '">' + v + '</button>').join('') + '</div></div>' +
    '<button class="btn btn-ghost btn-sm danger" data-act="reset">' + L.reset + '</button></div>';
}
function viewLibrary() {
  const L = t(), q = (S.lib.q || '').trim().toLowerCase(), cat = S.lib.cat;
  let list = items();
  if (cat === '*') list = list.filter(it => S.fav[it.id]); else if (cat) list = list.filter(it => it.c === cat);
  if (q) list = list.filter(it => (it.x + ' ' + it.m + ' ' + it.q + ' ' + it.e).toLowerCase().includes(q));
  const chips = '<div class="chips"><button class="chip ' + (!cat ? 'on' : '') + '" data-act="lcat" data-c="">' + L.all + '</button>' + CATS[S.mode].map(([c, n]) => '<button class="chip ' + (cat === c ? 'on' : '') + '" data-act="lcat" data-c="' + c + '">' + n + '</button>').join('') + '<button class="chip ' + (cat === '*' ? 'on' : '') + '" data-act="lcat" data-c="*">' + L.favs + '</button></div>';
  return '<section class="hero"><div class="eyebrow">' + esc(L.modeName) + '</div><h1>' + L.tabs[2] + '</h1></section>' +
    '<input id="libq" class="search" type="search" placeholder="' + esc(L.search) + '" value="' + esc(S.lib.q) + '" autocomplete="off">' + chips +
    '<p class="small muted">' + L.results(list.length) + '</p><div class="list">' + (list.length ? list.map(it => { const r = S.srs[it.id];
      return '<button class="row" data-act="detail" data-id="' + it.id + '"><div class="row-main"><b>' + esc(it.x) + '</b><span class="muted small">' + esc(it.m) + '</span></div><div class="row-side">' + (S.fav[it.id] ? '<span class="star">★</span>' : '') + '<span class="dots">' + [1, 2, 3, 4, 5].map(i => '<i class="' + (r && r.b >= i ? 'f' : '') + '"></i>').join('') + '</span></div></button>'; }).join('') : '<p class="muted center">' + L.empty + '</p>') + '</div>';
}

/* ---------- misc ---------- */
let toastT;
function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2600); }
function speak(id) {
  const it = byId[id]; if (!('speechSynthesis' in window)) return;
  const u = new SpeechSynthesisUtterance(it.x + '. ' + plainEx(it.e)); u.lang = S.mode === 'de' ? 'de-DE' : 'en-US'; u.rate = .95;
  speechSynthesis.cancel(); speechSynthesis.speak(u);
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-act], [data-mode]'); if (!b) return;
  if (b.dataset.mode) { if (S.mode !== b.dataset.mode) { S.mode = b.dataset.mode; S.lib = { q: '', cat: '' }; save(); render(); window.scrollTo(0, 0); } return; }
  const a = b.dataset.act;
  if (a === 'start') startSession(b.dataset.kind, !!b.dataset.force);
  else if (a === 'flip') doFlip();
  else if (a === 'rate') { record(b.dataset.ok === '1'); next(); }
  else if (a === 'opt') choose(+b.dataset.i);
  else if (a === 'next') next();
  else if (a === 'again') startSession(b.dataset.kind, true);
  else if (a === 'close') closeSession();
  else if (a === 'detail') openDetail(b.dataset.id);
  else if (a === 'sheet-close') closeSheet();
  else if (a === 'fav') { const id = b.dataset.id; if (S.fav[id]) delete S.fav[id]; else S.fav[id] = 1; save(); b.classList.toggle('on', !!S.fav[id]); render(); }
  else if (a === 'speak') speak(b.dataset.id);
  else if (a === 'pcat') { const c = b.dataset.c, arr = S.cats[S.mode]; if (!c) S.cats[S.mode] = []; else { const i = arr.indexOf(c); if (i >= 0) arr.splice(i, 1); else arr.push(c); if (arr.length === CATS[S.mode].length) S.cats[S.mode] = []; } save(); render(); }
  else if (a === 'pfav') { S.favOnly = !S.favOnly; save(); render(); }
  else if (a === 'lcat') { S.lib.cat = b.dataset.c; save(); render(); }
  else if (a === 'goal') { S.goal = +b.dataset.v; save(); render(); }
  else if (a === 'newper') { S.newPer = +b.dataset.v; save(); render(); }
  else if (a === 'reset') { if (confirm(t().resetQ)) { for (const it of items()) delete S.srs[it.id]; save(); render(); } }
});
document.addEventListener('input', e => { if (e.target.id === 'libq') { S.lib.q = e.target.value; save(); S._focusLib = true; render(); S._focusLib = false; } });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if ($('#sheet').classList.contains('show')) closeSheet(); else if (SES) closeSession(); return; }
  if (!SES || e.target.tagName === 'INPUT') return;
  if (/^[1-4]$/.test(e.key)) { const o = document.querySelectorAll('#ses-body .opt')[+e.key - 1]; if (o && !o.disabled) o.click(); }
  else if (e.key === ' ' || e.key === 'Enter') { const n = $('#ses-body [data-act="next"]') || $('#flip:not([disabled])'); if (n) { e.preventDefault(); n.click(); } }
});
window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });
render();
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
window.__SG = { get state() { return S; } };
})();
