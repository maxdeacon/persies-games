// Persie's game cupboard: shared helpers, game registry, sound, Rafa drawing.
// Every game registers itself with PGC.add({id, name, page, icon, make(env)}).
// make(env) returns an object with any of: down(p), move(p), up(p), step(dt), draw(c), bg, clear.
window.PGC = (() => {
  const TAU = Math.PI * 2;
  const R = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const RI = (a, b) => Math.floor(R(a, b + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const NEON = ['#ff3b6b', '#ff8a1f', '#ffd31f', '#5df24a', '#22d3ee', '#3b82f6', '#a855f7', '#ff4fd8'];
  const hsl = (h, s = 100, l = 60, a = 1) => `hsla(${h % 360},${s}%,${l}%,${a})`;

  // Glow sprites: a soft radial blob per colour, drawn with drawImage (fast on iPhone).
  const glowCache = {};
  function glow(color) {
    if (glowCache[color]) return glowCache[color];
    const s = 64, cv = document.createElement('canvas');
    cv.width = cv.height = s;
    const x = cv.getContext('2d'), g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    // Fill with the colour, then cut it to a soft round falloff (works for hex, rgb and hsl strings).
    x.fillStyle = color; x.fillRect(0, 0, s, s);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.22, 'rgba(0,0,0,.9)');
    g.addColorStop(0.5, 'rgba(0,0,0,.3)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.globalCompositeOperation = 'destination-in'; x.fillStyle = g; x.fillRect(0, 0, s, s);
    return (glowCache[color] = cv);
  }
  function halo(c, x, y, r, color, a = 1) {
    const prev = c.globalAlpha; c.globalAlpha = prev * a;
    c.drawImage(glow(color), x - r, y - r, r * 2, r * 2);
    c.globalAlpha = prev;
  }
  function disc(c, x, y, r, color) { c.fillStyle = color; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fill(); }
  function ring(c, x, y, r, color, w = 3) { c.strokeStyle = color; c.lineWidth = w; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.stroke(); }
  function rrect(c, x, y, w, h, r) { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); }
  function star(c, x, y, r1, r2, n = 5, rot = -Math.PI / 2) {
    c.beginPath();
    for (let i = 0; i < n * 2; i++) { const r = i % 2 ? r2 : r1, a = rot + (i * Math.PI) / n; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
    c.closePath();
  }
  function heart(c, x, y, s) {
    c.beginPath(); c.moveTo(x, y + s * 0.35);
    c.bezierCurveTo(x - s * 1.1, y - s * 0.35, x - s * 0.45, y - s * 1.05, x, y - s * 0.45);
    c.bezierCurveTo(x + s * 0.45, y - s * 1.05, x + s * 1.1, y - s * 0.35, x, y + s * 0.35);
    c.closePath();
  }

  // Simple particle pool used by many games.
  class Parts {
    constructor() { this.a = []; }
    add(o) { this.a.push(Object.assign({ x: 0, y: 0, vx: 0, vy: 0, life: 1, max: 1, g: 0, drag: 0, r: 4 }, o)); }
    step(dt) {
      const a = this.a;
      for (let i = a.length - 1; i >= 0; i--) {
        const p = a[i];
        p.vy += p.g * dt; const d = 1 - p.drag * dt; p.vx *= d; p.vy *= d;
        p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt / p.max;
        if (p.spin) p.rot = (p.rot || 0) + p.spin * dt;
        if (p.life <= 0) a.splice(i, 1);
      }
      if (a.length > 1500) a.splice(0, a.length - 1500);
    }
  }

  // ---------- sound (synthesised, no files) ----------
  let ac = null, master = null;
  const S = { on: true };
  function audio() {
    if (!S.on) return null;
    try {
      if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = 0.5; master.connect(ac.destination); }
      if (ac.state === 'suspended') ac.resume();
    } catch (e) { return null; }
    return ac;
  }
  let last = 0;
  function tone(freq, dur = 0.25, type = 'sine', vol = 0.18, slide = 0) {
    const a = audio(); if (!a) return;
    const t = a.currentTime; if (t - last < 0.025) return; last = t;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq * slide), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
  }
  const PENTA = [0, 2, 4, 7, 9];
  const noteF = i => 261.63 * Math.pow(2, (Math.floor(i / 5) * 12 + PENTA[((i % 5) + 5) % 5]) / 12);
  const snd = {
    note: (i, type = 'triangle', d = 0.35) => tone(noteF(i), d, type, 0.16),
    noteAt: (x, W, type, d) => snd.note(Math.floor((x / W) * 10) + 3, type, d),
    pop: () => tone(R(500, 800), 0.09, 'sine', 0.22, 0.4),
    boing: () => tone(R(180, 260), 0.3, 'sine', 0.2, 2.2),
    chime: () => { const b = RI(5, 12); snd.note(b, 'sine', 0.6); setTimeout(() => snd.note(b + 2, 'sine', 0.6), 90); },
    whoosh: () => tone(R(300, 500), 0.4, 'sawtooth', 0.04, 0.3),
    thud: () => tone(R(90, 130), 0.18, 'sine', 0.25, 0.5),
    zap: () => tone(R(900, 1400), 0.18, 'square', 0.05, 0.2),
    woof: () => { tone(330, 0.12, 'sawtooth', 0.12, 0.6); setTimeout(() => tone(260, 0.16, 'sawtooth', 0.12, 0.55), 130); },
  };

  // ---------- Rafa the dachshund ----------
  // Drawn between a rear point (rx,ry) and a front point (fx,fy): the body stretches like a sausage.
  const FUR = '#9a4a1f', FUR2 = '#7a3412', BELLY = '#c97a3f', DARK = '#3b1a0b';
  function rafa(c, rx, ry, fx, fy, o = {}) {
    const s = o.s || 1, ph = o.phase || 0, moving = o.moving || 0, wag = o.wag || 0;
    const dir = fx >= rx ? 1 : -1;
    const legH = 16 * s, bodyW = 30 * s;
    // legs
    const legs = [[rx + dir * 6 * s, ry], [rx + dir * 16 * s, ry], [fx - dir * 14 * s, fy], [fx - dir * 4 * s, fy]];
    c.lineCap = 'round';
    legs.forEach(([lx, ly], i) => {
      const sw = Math.sin(ph * 10 + i * 1.7) * 6 * s * moving;
      c.strokeStyle = i % 2 ? FUR2 : FUR; c.lineWidth = 9 * s;
      c.beginPath(); c.moveTo(lx, ly + 4 * s); c.lineTo(lx + sw, ly + bodyW / 2 + legH); c.stroke();
      disc(c, lx + sw + dir * 2 * s, ly + bodyW / 2 + legH + 1 * s, 5.5 * s, DARK);
    });
    // tail
    const ta = Math.sin(ph * (wag ? 26 : 5)) * (wag ? 0.7 : 0.25);
    c.strokeStyle = FUR; c.lineWidth = 7 * s;
    c.beginPath(); c.moveTo(rx - dir * 6 * s, ry - 4 * s);
    c.quadraticCurveTo(rx - dir * 22 * s, ry - 10 * s, rx - dir * (26 * s) + Math.sin(ta) * 10 * s * dir, ry - 26 * s + Math.cos(ta) * 4 * s);
    c.stroke();
    // body: the sausage
    const mx = (rx + fx) / 2, my = (ry + fy) / 2 - 4 * s * Math.min(1, Math.abs(fx - rx) / 200);
    c.strokeStyle = FUR; c.lineWidth = bodyW;
    c.beginPath(); c.moveTo(rx, ry); c.quadraticCurveTo(mx, my, fx, fy); c.stroke();
    c.strokeStyle = BELLY; c.lineWidth = bodyW * 0.3;
    c.beginPath(); c.moveTo(rx + dir * 4 * s, ry + bodyW * 0.28); c.quadraticCurveTo(mx, my + bodyW * 0.3, fx - dir * 4 * s, fy + bodyW * 0.28); c.stroke();
    c.strokeStyle = 'rgba(255,220,180,.18)'; c.lineWidth = bodyW * 0.18;
    c.beginPath(); c.moveTo(rx, ry - bodyW * 0.28); c.quadraticCurveTo(mx, my - bodyW * 0.3, fx, fy - bodyW * 0.28); c.stroke();
    // head
    const hx = fx + dir * 12 * s, hy = fy - 20 * s + (o.bob || 0);
    c.fillStyle = FUR; c.beginPath(); c.ellipse(hx, hy, 17 * s, 15 * s, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(hx + dir * 19 * s, hy + 5 * s, 15 * s, 8.5 * s, dir * 0.12, 0, TAU); c.fill();
    c.fillStyle = BELLY; c.beginPath(); c.ellipse(hx + dir * 21 * s, hy + 9 * s, 11 * s, 4.5 * s, 0, 0, TAU); c.fill();
    disc(c, hx + dir * 33 * s, hy + 3 * s, 4.5 * s, DARK); // nose
    // eye
    if (o.blink) { c.strokeStyle = DARK; c.lineWidth = 2.5 * s; c.beginPath(); c.moveTo(hx + dir * 3 * s, hy - 3 * s); c.lineTo(hx + dir * 11 * s, hy - 3 * s); c.stroke(); }
    else { disc(c, hx + dir * 7 * s, hy - 3 * s, 4 * s, DARK); disc(c, hx + dir * 8.5 * s, hy - 4.5 * s, 1.4 * s, '#fff'); }
    // ear
    const ef = Math.sin(ph * 12) * 0.25 * moving + (o.earUp || 0);
    c.save(); c.translate(hx - dir * 6 * s, hy - 6 * s); c.rotate(dir * (0.25 - ef));
    c.fillStyle = FUR2; c.beginPath(); c.ellipse(0, 14 * s, 8 * s, 16 * s, 0, 0, TAU); c.fill(); c.restore();
    if (o.tongue) { c.fillStyle = '#ff6b8a'; c.beginPath(); c.ellipse(hx + dir * 24 * s, hy + 14 * s, 4 * s, 6 * s, 0, 0, TAU); c.fill(); }
  }

  const games = [];
  function add(g) { games.push(g); }

  return { TAU, R, RI, pick, clamp, lerp, NEON, hsl, glow, halo, disc, ring, rrect, star, heart, Parts, tone, snd, S, audio, rafa, games, add };
})();
