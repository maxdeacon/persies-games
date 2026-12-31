// Persie's game cupboard: screens, parent controls and the game loop.
{
const { games, TAU } = PGC;
const $ = s => document.querySelector(s);
const body = document.body;

// ---------- settings ----------
const KEY = 'pgc.settings.v1';
const S = Object.assign({ parentGesture: true, intensity: 'playful', timer: 0, rotation: false, every: 30, excluded: [], sound: true, calm: false, seenIntro: false }, load());
function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} apply(); }
const K = { gentle: 0.6, playful: 1, active: 1.4 };
function apply() { body.classList.toggle('calm', S.calm); body.classList.toggle('gentle', S.intensity === 'gentle'); PGC.S.on = S.sound; }
apply();

// ---------- small UI helpers ----------
const svgIcon = g => `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">${g.icon}</svg>`;
const I = {
  lock: '<svg viewBox="0 0 24 24" fill="#8a91a8"><path d="M7 11V8a5 5 0 0 1 9.6-2" stroke="#8a91a8" stroke-width="2.4" fill="none" stroke-linecap="round"/><rect x="4.5" y="11" width="13" height="10" rx="2.5"/></svg>',
  dots: '<svg viewBox="0 0 24 24" fill="#fff"><circle cx="5" cy="12" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="19" cy="12" r="2.2"/></svg>',
  rainbow: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2.2"><path d="M3 18a9 9 0 0 1 18 0" stroke="#ff8a3a"/><path d="M6.5 18a5.5 5.5 0 0 1 11 0" stroke="#ffd34a"/><path d="M10 18a2 2 0 0 1 4 0" stroke="#7be07a"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M15 3a9 9 0 1 0 6 15A8 8 0 0 1 15 3z"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  chev: '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M9 5l7 7-7 7"/></svg>',
  hand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10.5V4a1.5 1.5 0 0 1 3 0v7M14 10.5V5.5a1.5 1.5 0 0 1 3 0V13M17 9.5a1.5 1.5 0 0 1 3 0V15a7 7 0 0 1-7 7h-1a6 6 0 0 1-5-2.7L4 15.5a1.6 1.6 0 0 1 2.6-1.9L8 15"/></svg>',
  eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  timer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9.5 2h5"/></svg>',
  rot: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M20 11a8 8 0 0 0-14.6-4.5M4 4v3h3M4 13a8 8 0 0 0 14.6 4.5M20 20v-3h-3"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  ban: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/></svg>',
  bell: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 22a2.5 2.5 0 0 0 2.4-2h-4.8A2.5 2.5 0 0 0 12 22zM19 16l-1.5-1.8V10a5.5 5.5 0 0 0-4.3-5.4V4a1.2 1.2 0 0 0-2.4 0v.6A5.5 5.5 0 0 0 6.5 10v4.2L5 16v1h14z"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5M8 7h7"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg>',
  replay: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5M4 4v4.5h4.5"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 15H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 9 4.6V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 21 9h.1a2 2 0 1 1 0 4H21a1.7 1.7 0 0 0-1.6 2z"/></svg>',
  padlock: '<svg viewBox="0 0 120 120"><defs><linearGradient id="pl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5ab8ff"/><stop offset="1" stop-color="#1f7ae0"/></linearGradient></defs><path d="M38 54V40a22 22 0 0 1 44 0v14" stroke="#4aa6ff" stroke-width="11" fill="none"/><rect x="26" y="52" width="68" height="56" rx="14" fill="url(#pl)"/><circle cx="60" cy="76" r="7" fill="#0d3a73"/><rect x="57" y="78" width="6" height="14" rx="3" fill="#0d3a73"/></svg>',
  heart: '<svg viewBox="0 0 120 120"><defs><linearGradient id="hg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff4fd8"/><stop offset="1" stop-color="#8a3bff"/></linearGradient></defs><path d="M60 100 C10 68 18 22 60 42 C102 22 110 68 60 100Z" fill="url(#hg)"/></svg>',
  mark: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="none" stroke="#3b82f6" stroke-width="6" opacity=".7"/><circle cx="50" cy="50" r="32" fill="none" stroke="#b44bff" stroke-width="7"/><circle cx="50" cy="50" r="20" fill="none" stroke="#ff3fae" stroke-width="7"/><circle cx="50" cy="50" r="9" fill="#fff"/></svg>',
};
const LOGO = `<div class="logo"><b>Persie's</b><i>game cupboard</i></div>`;
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.remove('hidden'); t.style.opacity = 1; clearTimeout(toastT); toastT = setTimeout(() => { t.style.opacity = 0; setTimeout(() => t.classList.add('hidden'), 400); }, 1800); }
function overlay(html, cls = '') { const o = document.createElement('div'); o.className = 'ov ' + cls; o.innerHTML = html; $('#app').appendChild(o); return o; }
function closeAll() { document.querySelectorAll('.ov').forEach(o => o.remove()); }

// ---------- home ----------
function renderHome() {
  const pages = [0, 1, 2].map(n => games.filter(g => g.page === n));
  $('#pages').innerHTML = pages.map(list => `<div class="page">${list.map(g => `<button class="tile" data-id="${g.id}" aria-label="${g.name}"><div class="ic">${svgIcon(g)}</div><span>${g.name}</span></button>`).join('')}</div>`).join('');
  $('#dots').innerHTML = pages.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('');
  $('#seg').innerHTML = `<button id="vivid" class="${S.calm ? '' : 'on'}">${I.rainbow}Vivid</button><button id="calm" class="${S.calm ? 'on' : ''}">${I.moon}Calm</button>`;
}
$('#lockBtn').innerHTML = I.lock; $('#moreBtn').innerHTML = I.dots;
renderHome();
$('#pages').addEventListener('scroll', () => { const i = Math.round($('#pages').scrollLeft / $('#pages').clientWidth); document.querySelectorAll('#dots i').forEach((d, k) => d.classList.toggle('on', k === i)); }, { passive: true });
$('#pages').addEventListener('click', e => { const t = e.target.closest('.tile'); if (t) startGame(games.findIndex(g => g.id === t.dataset.id)); });
$('#seg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.calm = b.id === 'calm'; save(); renderHome(); toast(S.calm ? 'Calm mode is now on' : 'Vivid mode is now on'); });
$('#lockBtn').onclick = () => gate(() => guidedAccess());
$('#moreBtn').onclick = () => gate(() => menu());

// ---------- parent gate: a code written in words ----------
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
let unlockedUntil = 0;
function gate(ok, force) {
  if (!force && Date.now() < unlockedUntil) return ok();
  const code = Array.from({ length: 4 }, () => 1 + Math.floor(Math.random() * 9));
  let typed = '';
  const o = overlay(`<div class="card" role="dialog" aria-label="Parent check"><h2>Grown-ups only</h2><p class="sub">Type the numbers below to continue.</p>
    <div class="code">Code: ${code.map(n => WORDS[n]).join(', ')}</div><div class="pins">${'<i></i>'.repeat(4)}</div>
    <div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-n="${n}">${n}</button>`).join('')}<span></span><button data-n="0">0</button><button data-n="del" class="sm">Delete</button></div>
    <button class="wide" data-n="cancel">Cancel</button></div>`, 'dim');
  const pins = o.querySelectorAll('.pins i');
  o.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const n = b.dataset.n;
    if (n === 'cancel') return o.remove();
    if (n === 'del') typed = typed.slice(0, -1); else if (typed.length < 4) typed += n;
    pins.forEach((p, i) => p.classList.toggle('on', i < typed.length));
    if (typed.length === 4) {
      if (typed === code.join('')) { unlockedUntil = Date.now() + 60000; o.remove(); ok(); }
      else { const c = o.querySelector('.card'); c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); setTimeout(() => { o.remove(); gate(ok, true); }, 450); }
    }
  });
}

// ---------- grown-up menu ----------
function menu() {
  const o = overlay(`<div class="menu">
    <button data-a="sound">${I.bell}${S.sound ? 'Turn sound off' : 'Turn sound on'}</button>
    <button data-a="settings">${I.gear}Settings</button>
    <button data-a="help">${I.book}How it works</button>
    <button data-a="ga">${I.shield}Lock the iPhone</button></div>`, 'dim');
  o.style.background = '#0006';
  o.addEventListener('click', e => {
    const b = e.target.closest('button'); o.remove(); if (!b) return;
    const a = b.dataset.a;
    if (a === 'sound') { S.sound = !S.sound; save(); toast(S.sound ? 'Sound on' : 'Sound off'); }
    if (a === 'settings') settings();
    if (a === 'help') help();
    if (a === 'ga') guidedAccess();
  });
}

// ---------- settings ----------
const row = (icon, title, sub, right, attrs = '') => `<button class="row" ${attrs}>${icon}<span class="t"><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</span>${right}</button>`;
const sw = on => `<span class="sw ${on ? 'on' : ''}"></span>`;
const val = v => `<span class="v">${v}</span>${I.chev}`;
const timerLabel = () => S.timer ? `${S.timer} min` : 'Off';
const everyLabel = () => S.every < 60 ? `${S.every} s` : `${S.every / 60} min`;
function page(title, inner, onBack) {
  const o = overlay(`<div class="bar"><button class="back" aria-label="Back">${I.back}</button><h1>${title}</h1></div><div class="scrollv">${inner}</div>`);
  o.querySelector('.back').onclick = () => { o.remove(); onBack && onBack(); };
  return o;
}
function settings() {
  const o = page('Settings', `
    <div class="grp">General</div><div class="list">
      ${row(I.hand, 'Parent gesture', 'Hold 4 fingers to leave a game', sw(S.parentGesture), 'data-a="gesture"')}
      ${row(I.eye, 'Visual intensity', '', val(S.intensity[0].toUpperCase() + S.intensity.slice(1)), 'data-a="intensity"')}
      ${row(I.timer, 'Play timer', '', val(timerLabel()), 'data-a="timer"')}</div>
    <div class="grp">Rotation</div><div class="list">
      ${row(I.rot, 'Rotation mode', 'Move to the next game by itself', sw(S.rotation), 'data-a="rotation"')}
      ${row(I.clock, 'Change every', '', val(everyLabel()), `data-a="every" ${S.rotation ? '' : 'data-off="1"'}`)}
      ${row(I.ban, 'Skipped games', 'Rotation never lands on these', val(S.excluded.length || 'None'), `data-a="excluded" ${S.rotation ? '' : 'data-off="1"'}`)}</div>
    <div class="grp">Feedback</div><div class="list">
      ${row(I.bell, 'Sound', 'Soft notes and pops', sw(S.sound), 'data-a="sound"')}</div>
    <div class="grp">Help</div><div class="list">
      ${row(I.book, 'How it works', 'The 4-finger hold, the code and more', I.chev, 'data-a="help"')}
      ${row(I.shield, 'Lock the iPhone', 'Guided Access, step by step', I.chev, 'data-a="ga"')}
      ${row(I.info, 'Safety information', '', I.chev, 'data-a="safety"')}
      ${row(I.replay, 'Replay the welcome tour', '', I.chev, 'data-a="tour"')}</div>
    <p class="ver">Persie's game cupboard · ${games.length} games · version 1.0</p>`);
  o.querySelectorAll('[data-off]').forEach(r => r.classList.add('off'));
  o.addEventListener('click', e => {
    const b = e.target.closest('.row'); if (!b) return; const a = b.dataset.a;
    const refresh = () => { o.remove(); settings(); };
    if (a === 'gesture') { S.parentGesture = !S.parentGesture; save(); toast(S.parentGesture ? 'Parent gesture on' : 'Using a close button instead'); refresh(); }
    if (a === 'rotation') { S.rotation = !S.rotation; save(); refresh(); }
    if (a === 'sound') { S.sound = !S.sound; save(); toast(S.sound ? 'Sound on' : 'Sound off'); refresh(); }
    if (a === 'intensity') choose('Visual intensity', 'How much motion, brightness and busyness the games show. Gentle also dims the screen a little. This is a comfort choice, not an age guide.', [['gentle', 'Gentle'], ['playful', 'Playful'], ['active', 'Active']], () => S.intensity, v => S.intensity = v, refresh);
    if (a === 'timer') choose('Play timer', 'How long a play session lasts. When time is up the games pause on a sleepy screen until a grown-up unlocks them.', [[0, 'Off'], [1, '1 min'], [5, '5 min'], [10, '10 min'], [15, '15 min'], [30, '30 min']], () => S.timer, v => { S.timer = v; playUsed = 0; }, refresh);
    if (a === 'every') choose('Change every', 'How long each game stays on screen in rotation mode.', [[15, '15 seconds'], [30, '30 seconds'], [60, '1 minute'], [120, '2 minutes'], [300, '5 minutes']], () => S.every, v => S.every = v, refresh);
    if (a === 'excluded') excluded(refresh);
    if (a === 'help') help();
    if (a === 'ga') guidedAccess();
    if (a === 'safety') safety();
    if (a === 'tour') { closeAll(); tour(); }
  });
}
function choose(title, note, opts, get, set, done) {
  const o = page(title, `<div class="note">${note}</div><div class="list" style="margin-top:14px">${opts.map(([v, l]) => `<button class="row" data-v="${v}"><span class="t"><b>${l}</b></span>${get() == v ? '<span class="tick">✓</span>' : ''}</button>`).join('')}</div>`, done);
  o.addEventListener('click', e => { const b = e.target.closest('.row'); if (!b) return; const v = isNaN(+b.dataset.v) ? b.dataset.v : +b.dataset.v; set(v); save(); o.querySelectorAll('.row').forEach(r => { r.querySelector('.tick')?.remove(); if (r === b) r.insertAdjacentHTML('beforeend', '<span class="tick">✓</span>'); }); });
}
function excluded(done) {
  const o = page('Skipped games', `<div class="note">Rotation mode skips any game ticked here. Persie can still open them from the cupboard.</div><div class="list" style="margin-top:14px">${games.map(g => `<button class="row" data-id="${g.id}"><span class="ic" style="width:34px;height:34px;border-radius:9px;overflow:hidden;flex:none">${svgIcon(g)}</span><span class="t"><b>${g.name}</b></span>${S.excluded.includes(g.id) ? '<span class="tick">✓</span>' : ''}</button>`).join('')}</div>`, done);
  o.addEventListener('click', e => { const b = e.target.closest('.row'); if (!b) return; const id = b.dataset.id, i = S.excluded.indexOf(id); if (i < 0) S.excluded.push(id); else S.excluded.splice(i, 1); save(); const t = b.querySelector('.tick'); t ? t.remove() : b.insertAdjacentHTML('beforeend', '<span class="tick">✓</span>'); });
}

// ---------- info pages ----------
const GA_STEPS = `<ol class="steps">
  <li><b>1</b><span>On the iPhone open <strong>Settings › Accessibility › Guided Access</strong> and switch it on.</span></li>
  <li><b>2</b><span>Tap <strong>Passcode Settings</strong> and set a Guided Access passcode, or turn on Face ID for ending it. Recommended.</span></li>
  <li><b>3</b><span>Come back to Persie's game cupboard, <strong>triple-click the side button</strong> (Home button on older iPhones), then tap <strong>Start</strong>.</span></li>
  <li><b>4</b><span>Before tapping Start you can circle any buttons around the game with a finger to switch them off.</span></li>
  <li><b>5</b><span>To finish, triple-click again, enter the passcode and tap <strong>End</strong>.</span></li></ol>`;
function guidedAccess() {
  const o = overlay(`<div class="info"><div class="hero">${I.padlock}</div><h2>Lock the iPhone</h2>
    <p>Guided Access keeps the iPhone inside this app, so Persie can't swipe home, pull down notifications or open other apps by accident.</p>${GA_STEPS}
    <div class="grow"></div><button class="cta">OK</button><a class="link" href="https://support.apple.com/en-gb/111795">More on Apple's support page</a></div>`);
  o.querySelector('.cta').onclick = () => o.remove();
}
function safety(after) {
  const o = overlay(`<div class="info"><div class="hero">${I.heart}</div><h2>Play together</h2>
    <p>Some games use bright colours, quick motion and short flashes. The cupboard is made for short play with a grown-up close by. Please don't leave Persie alone with the phone.</p>
    <p>Don't use it if she is sensitive to flashing lights. Stop straight away if she seems uncomfortable, overexcited or dizzy, or if you notice staring, unusual eye movements, twitching or anything seizure-like.</p>
    <p>Gentle visual intensity and Calm mode both tone things down. This is a toy, not therapy, a sleep aid or a development check.</p>
    <div class="grow"></div><button class="cta">I understand</button></div>`);
  o.querySelector('.cta').onclick = () => { o.remove(); after && after(); };
}
function help() {
  const o = page('How it works', `<div class="help">
    <div class="note" style="text-align:center"><svg viewBox="0 0 200 200" style="width:150px;height:150px">${demoSVG()}</svg></div>
    <h3>Leaving a game: the 4-finger hold</h3>
    <p>Games fill the whole screen and have no buttons, so little fingers can't wander off. To get back to the cupboard:</p>
    <ul><li>Put <strong>four fingertips</strong> on the screen at the same time, anywhere.</li>
    <li>Keep them still. A countdown ring appears in the middle: <strong>3, 2, 1</strong>.</li>
    <li>Hold until it finishes (about three seconds) and you're back at the cupboard.</li>
    <li>Lift any finger early and it cancels, which is why toddlers almost never trigger it.</li></ul>
    <div class="note">Tips: spread your fingers a little and use the pads, not nails. If it ever won't register, switch <strong>Parent gesture</strong> off in Settings. A small ✕ appears in each game instead, and it asks for the grown-up code.</div>
    <h3>The grown-up code</h3>
    <p>The padlock and ••• buttons on the cupboard ask for four numbers written as words, such as "five, six, eight, three". Read them and type the digits. Persie can't read yet, so she can't get in. Once you're through, you won't be asked again for a minute.</p>
    <h3>Vivid and Calm</h3>
    <p>The switch at the top of the cupboard. Calm turns every game black and white for a quieter, wind-down feel. Anyone can flip it.</p>
    <h3>Play timer and rotation</h3>
    <p>In Settings. The play timer pauses everything on a sleepy screen when time is up. Rotation mode moves to a new game every so often by itself, skipping any you tick.</p>
    <h3>Lock the iPhone</h3>
    <p>For real peace of mind, use Apple's Guided Access so Persie can't leave the app at all.</p>${GA_STEPS}
    <button class="cta" data-a="tour">Replay the welcome tour</button></div>`);
  o.querySelector('[data-a=tour]').onclick = () => { closeAll(); tour(); };
}
// Animated hand demo: four fingertips land, the ring fills, 3-2-1.
function demoSVG() {
  const pts = [[70, 92], [92, 78], [114, 80], [134, 96]];
  return `<rect x="45" y="10" width="110" height="180" rx="20" fill="#0d1124" stroke="#2c3355" stroke-width="3"/>
    <circle cx="100" cy="135" r="24" fill="none" stroke="#2a2f48" stroke-width="7"/>
    <circle cx="100" cy="135" r="24" fill="none" stroke="url(#dg)" stroke-width="7" stroke-linecap="round" stroke-dasharray="151" stroke-dashoffset="151" transform="rotate(-90 100 135)"><animate attributeName="stroke-dashoffset" values="151;151;0;0" keyTimes="0;.25;.85;1" dur="4s" repeatCount="indefinite"/></circle>
    <text x="100" y="143" text-anchor="middle" font-size="22" font-weight="800" fill="#fff" font-family="Baloo 2,system-ui"><tspan>3<animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;.24;.25;.45;.46;1" dur="4s" repeatCount="indefinite"/></tspan></text>
    <text x="100" y="143" text-anchor="middle" font-size="22" font-weight="800" fill="#fff" font-family="Baloo 2,system-ui" opacity="0">2<animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;.45;.46;.65;.66;1" dur="4s" repeatCount="indefinite"/></text>
    <text x="100" y="143" text-anchor="middle" font-size="22" font-weight="800" fill="#fff" font-family="Baloo 2,system-ui" opacity="0">1<animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;.65;.66;.9;1" dur="4s" repeatCount="indefinite"/></text>
    <defs><linearGradient id="dg"><stop offset="0" stop-color="#ff3d6e"/><stop offset="1" stop-color="#ffb02e"/></linearGradient></defs>
    ${pts.map(([x, y], i) => `<g opacity="0"><circle cx="${x}" cy="${y}" r="13" fill="#ff8ab4" opacity=".35"/><circle cx="${x}" cy="${y}" r="8" fill="#ffd2e2"/><animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;${(0.04 + i * 0.04).toFixed(2)};${(0.08 + i * 0.04).toFixed(2)};.9;1" dur="4s" repeatCount="indefinite"/></g>`).join('')}`;
}

// ---------- welcome tour (first launch) ----------
function tour(done) {
  let step = 0;
  const steps = [
    () => `${LOGO}<h2 style="margin-top:22px">Welcome!</h2><p>${games.length} tap-and-play games for little hands, with Rafa the sausage dog on the last page.</p><p>A grown-up stays in charge with a few simple tricks. This takes about a minute.</p>`,
    () => `<svg class="demo" viewBox="0 0 200 200">${demoSVG()}</svg><h2>Leaving a game</h2><p>Hold <strong>four fingers</strong> on the screen. A 3-2-1 countdown appears; keep holding until it finishes. Lift a finger and it cancels.</p><div class="try" id="try">Try it here with four fingers</div>`,
    () => `<div style="width:100%;max-width:320px" class="card"><div class="code">Code: five, six, eight, three</div><div class="pins"><i class="on"></i><i class="on"></i><i></i><i></i></div></div><h2>The grown-up code</h2><p>The padlock and ••• buttons on the cupboard ask for numbers written as words. Read them, type the digits, and you're into Settings.</p>`,
    () => `<div style="width:84px;height:84px">${I.padlock}</div><h2>Lock the iPhone</h2><p>Turn on Guided Access once in <strong>Settings › Accessibility › Guided Access</strong>. Then triple-click the side button while the cupboard is open and tap Start.</p><p>Persie then can't swipe home or open notifications. Full steps are in Settings › Lock the iPhone.</p>`,
    () => `<div style="width:90px;height:90px">${I.heart}</div><h2>Play together</h2><p>Some games are bright and fast, with brief flashes. Play is meant to be short, with a grown-up close by. Stop if Persie seems overwhelmed, dizzy or unwell, and don't use it if she's sensitive to flashing lights.</p>`,
  ];
  const o = overlay(`<div class="wt"></div>`);
  o.style.zIndex = 40;
  const wt = o.querySelector('.wt');
  function render() {
    const last = step === steps.length - 1;
    wt.innerHTML = steps[step]() + `<div class="nav">${step ? '<button class="skip" data-a="back">Back</button>' : ''}<button class="cta" data-a="next">${last ? 'I understand' : step ? 'Next' : "Let's go"}</button></div><div class="pdots">${steps.map((_, i) => `<i class="${i === step ? 'on' : ''}"></i>`).join('')}</div>${last ? '' : '<button class="skip" data-a="skip" style="padding:10px">Skip the tour</button>'}`;
    if (step === 1) practice(wt.querySelector('#try'));
  }
  wt.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a; if (a === 'back') step--; else if (a === 'next') { if (step === steps.length - 1) return finish(); step++; } else if (a === 'skip') return finish(); render(); });
  function finish() { S.seenIntro = true; save(); o.remove(); done && done(); }
  render();
}
function practice(el) {
  const ids = new Set(); let t0 = 0, raf;
  const upd = () => {
    if (ids.size >= 4) { const k = Math.min(1, (performance.now() - t0) / 3000); el.innerHTML = `<span style="font-size:28px;color:#fff">${Math.max(1, 3 - Math.floor(k * 3))}</span>`; if (k >= 1) { el.classList.add('done'); el.textContent = 'Got it! That gets you back to the cupboard.'; return; } raf = requestAnimationFrame(upd); }
  };
  el.addEventListener('pointerdown', e => { if (el.classList.contains('done')) return; ids.add(e.pointerId); if (ids.size === 4) { t0 = performance.now(); upd(); } else if (ids.size < 4) el.textContent = `${ids.size} finger${ids.size > 1 ? 's' : ''}… keep going`; });
  const lift = e => { ids.delete(e.pointerId); if (!el.classList.contains('done') && ids.size < 4) { cancelAnimationFrame(raf); el.textContent = ids.size ? `${ids.size} finger${ids.size > 1 ? 's' : ''}… keep going` : 'Try it here with four fingers'; } };
  el.addEventListener('pointerup', lift); el.addEventListener('pointercancel', lift);
}

// ---------- the game engine ----------
const cv = $('#cv'), ctx = cv.getContext('2d');
const E = { W: 0, H: 0, k: 1 };
let cur = -1, game = null, raf = 0, lastT = 0, ptrs = new Map(), holdT0 = 0, rotT = 0, playUsed = 0, resting = false;
function size() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  E.W = cv.clientWidth || innerWidth; E.H = cv.clientHeight || innerHeight;
  cv.width = Math.round(E.W * dpr); cv.height = Math.round(E.H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
function startGame(i) {
  if (i < 0) return;
  $('#home').classList.add('hidden'); $('#play').classList.remove('hidden');
  $('#closeBtn').classList.toggle('hidden', S.parentGesture);
  size(); load1(i); PGC.audio();
  lastT = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
}
function load1(i) {
  cur = i; ptrs.clear(); rotT = 0; E.k = K[S.intensity] || 1;
  try { game = games[i].make(E); } catch (err) { console.error(err); game = {}; }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = game.bg || '#000'; ctx.fillRect(0, 0, E.W, E.H);
  const p = $('#pill'); p.innerHTML = `<span class="mini">${svgIcon(games[i])}</span>${games[i].name}`; p.style.opacity = 1; clearTimeout(p._t); p._t = setTimeout(() => p.style.opacity = 0, 1700);
}
function exitGame() { cancelAnimationFrame(raf); game = null; cur = -1; ptrs.clear(); hideHold(); $('#play').classList.add('hidden'); $('#home').classList.remove('hidden'); }
function loop(t) {
  raf = requestAnimationFrame(loop);
  const dt = Math.min(0.05, (t - lastT) / 1000); lastT = t;
  if (!game) return;
  // play timer
  if (S.timer && !resting) { playUsed += dt; if (playUsed >= S.timer * 60) return rest(); }
  // rotation mode
  if (S.rotation && !holdT0) { rotT += dt; if (rotT >= S.every) { const pool = games.map((g, i) => i).filter(i => i !== cur && !S.excluded.includes(games[i].id)); if (pool.length) load1(pool[Math.floor(Math.random() * pool.length)]); else rotT = 0; } }
  // 4-finger hold
  if (holdT0) { const k = (t - holdT0) / 3000; if (k >= 1) { exitGame(); return; } showHold(k); }
  try {
    game.step && game.step(dt);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    if (game.clear !== false) { ctx.fillStyle = game.bg || '#000'; ctx.fillRect(0, 0, E.W, E.H); }
    ctx.save(); game.draw && game.draw(ctx); ctx.restore();
  } catch (err) { console.error(err); }
}
function showHold(k) {
  const h = $('#hold'), n = Math.max(1, 3 - Math.floor(k * 3));
  h.classList.remove('hidden');
  h.querySelector('.arc').setAttribute('stroke-dashoffset', 289 * (1 - k));
  h.querySelector('text').textContent = n;
}
function hideHold() { holdT0 = 0; $('#hold').classList.add('hidden'); }
function pt(e) { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
cv.addEventListener('pointerdown', e => {
  e.preventDefault(); if (!game) return;
  try { cv.setPointerCapture(e.pointerId); } catch (_) {}
  const { x, y } = pt(e), now = performance.now();
  const p = { id: e.pointerId, x, y, px: x, py: y, dx: 0, dy: 0, vx: 0, vy: 0, moved: 0, t: now, lt: now };
  ptrs.set(e.pointerId, p);
  if (S.parentGesture && ptrs.size >= 4 && !holdT0) holdT0 = now;
  try { game.down && game.down(p); } catch (err) { console.error(err); }
});
cv.addEventListener('pointermove', e => {
  const p = ptrs.get(e.pointerId); if (!p || !game) return;
  const { x, y } = pt(e), now = performance.now(), dtm = Math.max(1, now - p.lt) / 1000;
  p.px = p.x; p.py = p.y; p.dx = x - p.x; p.dy = y - p.y; p.x = x; p.y = y;
  p.vx = p.vx * 0.6 + (p.dx / dtm) * 0.4; p.vy = p.vy * 0.6 + (p.dy / dtm) * 0.4; p.moved += Math.hypot(p.dx, p.dy); p.lt = now;
  try { game.move && game.move(p); } catch (err) { console.error(err); }
});
const end = e => {
  const p = ptrs.get(e.pointerId); if (!p) return; ptrs.delete(e.pointerId);
  if (performance.now() - p.lt > 80) { p.vx = 0; p.vy = 0; }
  if (ptrs.size < 4) hideHold();
  try { game && game.up && game.up(p); } catch (err) { console.error(err); }
};
cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
['gesturestart', 'gesturechange', 'touchmove'].forEach(ev => document.addEventListener(ev, e => { if (!e.target.closest || !e.target.closest('.scrollv,.info,#pages')) e.preventDefault(); }, { passive: false }));
document.addEventListener('contextmenu', e => e.preventDefault());
$('#closeBtn').innerHTML = I.x;
$('#closeBtn').onclick = () => gate(exitGame);
addEventListener('resize', () => { if (!game) return; size(); game.resize && game.resize(); });
document.addEventListener('visibilitychange', () => { lastT = performance.now(); ptrs.clear(); hideHold(); });

// ---------- play timer rest screen ----------
function rest() {
  resting = true; cancelAnimationFrame(raf);
  const o = overlay(`<div class="rest"><svg viewBox="0 0 120 120" style="width:120px;height:120px"><path d="M78 18a44 44 0 1 0 26 66A38 38 0 0 1 78 18z" fill="#ffd96b"/><circle cx="66" cy="62" r="3" fill="#7a5a1a"/><path d="M52 60q4 4 8 0M70 74q6 4 12 0" stroke="#7a5a1a" stroke-width="3" fill="none" stroke-linecap="round"/><text x="96" y="30" fill="#c9cdda" font-size="14" font-weight="800">z</text><text x="104" y="16" fill="#c9cdda" font-size="10" font-weight="800">z</text></svg><h2>Time for a rest</h2><p>The games are sleeping now.</p><button class="cta">Grown-up: unlock</button></div>`);
  o.style.zIndex = 30;
  o.querySelector('.cta').onclick = () => gate(() => { o.remove(); resting = false; playUsed = 0; exitGame(); }, true);
}

// ---------- splash: logo while Rafa strolls across (tap to skip) ----------
function splash(next) {
  const sp = $('#splash');
  sp.innerHTML = `<div class="mark">${I.mark}</div>${LOGO}<div class="tag">TINY TOUCHES, BIG WONDER</div><canvas></canvas>`;
  const c = sp.querySelector('canvas'), x = c.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1);
  const W = innerWidth, H = innerHeight; c.width = W * dpr; c.height = H * dpr; x.scale(dpr, dpr);
  let t0 = performance.now(), done = false, id;
  const s = Math.min(1.2, W / 340), speed = 95 * s, start = -170 * s, exit = W + 60 * s;
  const total = (exit - start) / speed; // Rafa strolls the whole way across, then the cupboard opens
  function f(now) {
    const t = (now - t0) / 1000; x.clearRect(0, 0, W, H);
    const rx = start + t * speed, gy = H * 0.86;
    PGC.rafa(x, rx, gy, rx + 78 * s, gy, { s: s * 0.8, phase: t * 0.55, moving: 1, tongue: true, wag: true });
    if (t > total - 0.4) sp.style.opacity = Math.max(0, (total - t) / 0.4);
    if (t > total) return end();
    id = requestAnimationFrame(f);
  }
  function end() { if (done) return; done = true; cancelAnimationFrame(id); sp.style.opacity = 0; setTimeout(() => sp.remove(), 400); next(); }
  sp.addEventListener('pointerdown', end);
  id = requestAnimationFrame(f);
}
splash(() => { if (!S.seenIntro) tour(); });
window.PGC_app = { startGame, exitGame, S, settings, help, tour, gate };
}
