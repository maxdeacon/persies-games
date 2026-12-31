// Page 1 games: Ripple to Aquarium.
{
const { TAU, R, RI, pick, clamp, lerp, NEON, hsl, halo, disc, ring, rrect, star, heart, Parts, snd, add } = PGC;

// ---------- Ripple ----------
add({ id: 'ripple', name: 'Ripple', page: 0,
  icon: `<rect width="100" height="100" fill="#0b1630"/><circle cx="50" cy="50" r="38" fill="none" stroke="#1d4a9c" stroke-width="5"/><circle cx="50" cy="50" r="25" fill="none" stroke="#2f8cff" stroke-width="7"/><circle cx="50" cy="50" r="10" fill="none" stroke="#5cb8ff" stroke-width="6"/>`,
  make(E) {
    const rs = [];
    const spawn = (x, y) => { const c = pick(NEON); for (let i = 0; i < 3; i++) rs.push({ x, y, r: 2, d: i * 0.22, c: i ? pick(NEON) : c, a: 1 }); };
    return {
      bg: '#03050f',
      down(p) { spawn(p.x, p.y); snd.note(RI(4, 14), 'sine', 0.9); p.acc = 0; },
      move(p) { p.acc += Math.hypot(p.dx, p.dy); if (p.acc > 90) { p.acc = 0; spawn(p.x, p.y); snd.note(RI(4, 14), 'sine', 0.6); } },
      step(dt) { for (let i = rs.length - 1; i >= 0; i--) { const q = rs[i]; if ((q.d -= dt) > 0) continue; q.r += 110 * E.k * dt; q.a -= 0.38 * dt; if (q.a <= 0) rs.splice(i, 1); } },
      draw(c) {
        c.globalCompositeOperation = 'lighter';
        for (const q of rs) if (q.d <= 0) {
          c.globalAlpha = q.a * 0.25; ring(c, q.x, q.y, q.r, q.c, 12);
          c.globalAlpha = q.a; ring(c, q.x, q.y, q.r, q.c, 3.5);
        }
        c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      } };
  } });

// ---------- Grid Balls ----------
add({ id: 'gridballs', name: 'Grid Balls', page: 0,
  icon: `<rect width="100" height="100" fill="#2a1840"/>${[0,1,2].map(r=>[0,1,2].map(c=>{const col=['#ff4f8b','#3b82f6','#b44bff','#7cd93a','#3ee07a','#ff8a1f','#7cd93a','#3b82f6','#ff3b4f'][r*3+c];const f=(r+c)%2==0;return `<circle cx="${22+c*28}" cy="${22+r*28}" r="11" fill="${f?col:'none'}" stroke="${col}" stroke-width="3"/>`}).join('')).join('')}`,
  make(E) {
    let cells = [], cols, rows, sp;
    function build() { sp = E.W / 12; cols = Math.ceil(E.W / sp) + 1; rows = Math.ceil(E.H / sp) + 1; cells = []; for (let i = 0; i < cols * rows; i++) cells.push({ v: 0, c: pick(NEON) }); }
    build();
    const light = (x, y) => {
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const cx = (i + 0.5) * sp, cy = (j + 0.5) * sp, d = Math.hypot(cx - x, cy - y);
        if (d < sp * 1.6) { const cell = cells[j * cols + i], nv = 1 - d / (sp * 1.6) * 0.5; if (cell.v < 0.3 && nv > 0.6) snd.note(RI(3, 16), 'sine', 0.3); cell.v = Math.max(cell.v, nv); }
      }
    };
    return {
      bg: '#020308', resize: build,
      down(p) { light(p.x, p.y); }, move(p) { light(p.x, p.y); },
      step(dt) { for (const q of cells) q.v = Math.max(0, q.v - dt * 0.35 / E.k); },
      draw(c) {
        const r = sp * 0.36;
        for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
          const q = cells[j * cols + i], x = (i + 0.5) * sp, y = (j + 0.5) * sp;
          c.globalAlpha = 0.16; disc(c, x, y, r, q.c);
          if (q.v > 0.02) { c.globalAlpha = q.v; halo(c, x, y, r * 2.6, q.c, 0.8); disc(c, x, y, r, q.c); }
        }
        c.globalAlpha = 1;
      } };
  } });

// ---------- Bubbles ----------
add({ id: 'bubbles', name: 'Bubbles', page: 0,
  icon: `<rect width="100" height="100" fill="#101a3a"/><circle cx="52" cy="44" r="30" fill="#2f8cff22" stroke="#3b82f6" stroke-width="4"/><path d="M38 30 a18 18 0 0 1 16-6" stroke="#cfe6ff" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="72" cy="74" r="16" fill="none" stroke="#22d3ee" stroke-width="4"/><circle cx="26" cy="70" r="11" fill="none" stroke="#a855f7" stroke-width="4"/>`,
  make(E) {
    const bs = [], drops = new Parts();
    const spawn = (x, y) => { if (bs.length > 70) bs.shift(); bs.push({ x, y, r: R(14, 46), vy: -R(30, 80) * E.k, ph: R(TAU), c: pick(NEON), g: 0 }); };
    const pop = (i) => { const b = bs[i]; for (let k = 0; k < 14; k++) { const a = R(TAU), s = R(60, 200); drops.add({ x: b.x + Math.cos(a) * b.r, y: b.y + Math.sin(a) * b.r, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: 300, max: 0.6, r: R(2, 4), c: b.c }); } bs.splice(i, 1); snd.pop(); };
    return {
      bg: '#050a1c',
      down(p) { for (let i = bs.length - 1; i >= 0; i--) if (Math.hypot(bs[i].x - p.x, bs[i].y - p.y) < bs[i].r + 8) return pop(i); spawn(p.x, p.y); snd.note(RI(6, 12), 'sine', 0.3); p.acc = 0; },
      move(p) { p.acc += Math.hypot(p.dx, p.dy); if (p.acc > 45) { p.acc = 0; spawn(p.x, p.y); } },
      step(dt) { for (let i = bs.length - 1; i >= 0; i--) { const b = bs[i]; b.g = Math.min(1, b.g + dt * 4); b.ph += dt * 2; b.y += b.vy * dt; b.x += Math.sin(b.ph) * 20 * dt; if (b.y < -b.r - 10) bs.splice(i, 1); } drops.step(dt); },
      draw(c) {
        for (const b of bs) {
          const r = b.r * (0.4 + 0.6 * b.g);
          c.globalAlpha = 0.12; disc(c, b.x, b.y, r, b.c); c.globalAlpha = 0.9; ring(c, b.x, b.y, r, b.c, 2.5);
          c.globalAlpha = 0.8; c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.lineCap = 'round'; c.beginPath(); c.arc(b.x, b.y, r * 0.7, -2.6, -1.9); c.stroke();
        }
        for (const d of drops.a) { c.globalAlpha = d.life; disc(c, d.x, d.y, d.r, d.c); }
        c.globalAlpha = 1;
      } };
  } });

// ---------- Snowman ----------
add({ id: 'snowman', name: 'Snowman', page: 0,
  icon: `<rect width="100" height="100" fill="#cfe3ef"/><circle cx="50" cy="66" r="30" fill="#fff"/><path d="M24 44 Q50 10 76 44 Z" fill="#1f6f78"/><rect x="22" y="40" width="56" height="10" rx="4" fill="#2a8a94"/><circle cx="50" cy="14" r="8" fill="#f2b880"/><circle cx="40" cy="60" r="4" fill="#222"/><circle cx="60" cy="60" r="4" fill="#222"/><path d="M48 66 l18 4 -18 4z" fill="#ff7a1f"/><path d="M38 76 q12 8 24 0" stroke="#222" stroke-width="3" fill="none"/><circle cx="34" cy="68" r="4" fill="#ffb3c1"/><circle cx="66" cy="68" r="4" fill="#ffb3c1"/><rect x="28" y="92" width="44" height="8" fill="#e35a6a"/>`,
  make(E) {
    const flakes = new Parts(); let hatH = 190, sq = 0, look = { x: E.W / 2, y: E.H / 2 }, blink = 0;
    const sm = () => ({ x: E.W / 2, y: E.H * 0.82, r: Math.min(E.W * 0.17, 80) });
    for (let i = 0; i < 60; i++) flakes.add({ x: R(E.W), y: R(E.H), vy: R(20, 50), vx: 0, max: 1e9, r: R(1, 3), c: '#fff' });
    return {
      bg: '#0a1834',
      down(p) {
        const s = sm(); look = p;
        if (Math.hypot(p.x - s.x, p.y - (s.y - s.r * 1.4)) < s.r * 1.6) { hatH = (hatH + 70) % 360; sq = 1; snd.chime(); }
        else { for (let i = 0; i < 18 * E.k; i++) { const a = R(TAU), v = R(30, 150); flakes.add({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 40, drag: 1.5, max: R(2, 4), r: R(2, 5), c: '#fff', flake: 1 }); } snd.note(RI(8, 14), 'sine', 0.5); }
      },
      move(p) { look = p; },
      step(dt) { flakes.step(dt); for (const f of flakes.a) if (!f.flake && f.y > E.H) { f.y = -5; f.x = R(E.W); } sq = Math.max(0, sq - dt * 2.5); blink -= dt; if (blink < -3) blink = 0.15; },
      draw(c) {
        const s = sm(), r = s.r, b = Math.sin(sq * 12) * sq * 0.12;
        c.fillStyle = '#e8f2fb'; c.beginPath(); c.ellipse(E.W / 2, E.H + 30, E.W * 0.9, E.H * 0.2, 0, 0, TAU); c.fill();
        for (const f of flakes.a) { c.globalAlpha = f.flake ? f.life : 0.8; if (f.flake) { c.strokeStyle = '#fff'; c.lineWidth = 1.5; for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; c.beginPath(); c.moveTo(f.x - Math.cos(a) * f.r, f.y - Math.sin(a) * f.r); c.lineTo(f.x + Math.cos(a) * f.r, f.y + Math.sin(a) * f.r); c.stroke(); } } else disc(c, f.x, f.y, f.r, '#fff'); }
        c.globalAlpha = 1;
        c.save(); c.translate(s.x, s.y); c.scale(1 + b, 1 - b);
        disc(c, 0, 0, r, '#fff'); disc(c, 0, -r * 1.35, r * 0.72, '#fff');
        const hy = -r * 1.35;
        c.fillStyle = '#e35a6a'; rrect(c, -r * 0.62, hy + r * 0.5, r * 1.24, r * 0.22, 6); c.fill();
        // eyes follow the finger
        const ang = Math.atan2(look.y - (s.y + hy), look.x - s.x), ex = Math.cos(ang) * 3, ey = Math.sin(ang) * 3;
        if (blink > 0) { c.fillStyle = '#222'; c.fillRect(-r * 0.3 - 6, hy - r * 0.12, 12, 3); c.fillRect(r * 0.3 - 6, hy - r * 0.12, 12, 3); }
        else { disc(c, -r * 0.27 + ex, hy - r * 0.1 + ey, r * 0.08, '#222'); disc(c, r * 0.27 + ex, hy - r * 0.1 + ey, r * 0.08, '#222'); }
        c.fillStyle = '#ff7a1f'; c.beginPath(); c.moveTo(-3, hy + r * 0.05); c.lineTo(r * 0.45, hy + r * 0.13); c.lineTo(-3, hy + r * 0.22); c.fill();
        c.strokeStyle = '#222'; c.lineWidth = 3; c.beginPath(); c.arc(0, hy + r * 0.12, r * 0.3, 0.4, Math.PI - 0.4); c.stroke();
        disc(c, -r * 0.45, hy + r * 0.15, r * 0.09, '#ffb3c1'); disc(c, r * 0.45, hy + r * 0.15, r * 0.09, '#ffb3c1');
        c.fillStyle = hsl(hatH, 60, 40); c.beginPath(); c.moveTo(-r * 0.62, hy - r * 0.38); c.quadraticCurveTo(0, hy - r * 1.4, r * 0.62, hy - r * 0.38); c.fill();
        c.fillStyle = hsl(hatH, 60, 50); rrect(c, -r * 0.7, hy - r * 0.48, r * 1.4, r * 0.2, 6); c.fill();
        disc(c, 0, hy - r * 1.05, r * 0.14, '#f2b880');
        [-0.4, 0, 0.4].forEach(t => disc(c, 0, t * r, r * 0.07, '#333'));
        c.restore();
      } };
  } });

// ---------- Advent Calendar ----------
add({ id: 'advent', name: 'Advent Calendar', page: 0,
  icon: `<rect width="100" height="100" fill="#1b1d3a"/><path d="M14 46 L50 18 L86 46" fill="none" stroke="#fff" stroke-width="7" stroke-linejoin="round"/><rect x="24" y="44" width="52" height="38" fill="#3a1d6e"/><path d="M50 6 l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#ffd31f"/>${[0,1,2].map(i=>`<rect x="${29+i*16}" y="50" width="11" height="11" rx="2" fill="${['#5df24a','#ffd31f','#3b82f6'][i]}"/><rect x="${29+i*16}" y="66" width="11" height="11" rx="2" fill="${['#ff3b6b','#ffe9b0','#a855f7'][i]}"/>`).join('')}<rect x="14" y="82" width="72" height="6" rx="3" fill="#fff"/>`,
  make(E) {
    const T = ['🎁', '⭐', '🎄', '🔔', '⛄', '🍪', '🦌', '❄️', '🧸', '🍭', '🎅', '🕯️', '🧦', '🌟', '🎶', '🦉', '🐧', '🍬', '🎈', '🌙', '🐻', '🦊', '🎀', '🐶'];
    let doors = [], fx = new Parts(), allT = 0;
    const cols = 4, rows = 6;
    function build() { doors = []; const order = T.slice().sort(() => Math.random() - 0.5); for (let i = 0; i < 24; i++) doors.push({ n: i + 1, o: 0, open: false, t: order[i], c: NEON[i % 8] }); }
    build();
    const geo = () => { const pad = 14, top = 70, w = (E.W - pad * 2) / cols, h = (E.H - top - 30) / rows; return { pad, top, w, h }; };
    return {
      bg: '#0b0c22',
      down(p) {
        const g = geo(), i = Math.floor((p.x - g.pad) / g.w), j = Math.floor((p.y - g.top) / g.h);
        if (i < 0 || i >= cols || j < 0 || j >= rows) return;
        const d = doors[j * cols + i];
        if (!d.open) { d.open = true; snd.chime(); const x = g.pad + (i + 0.5) * g.w, y = g.top + (j + 0.5) * g.h; for (let k = 0; k < 20; k++) { const a = R(TAU), v = R(60, 220); fx.add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 2, max: 0.9, r: R(2, 4), c: pick(NEON) }); } }
        else { d.wig = 1; snd.boing(); }
      },
      step(dt) { for (const d of doors) { d.o = clamp(d.o + (d.open ? dt * 3 : -dt * 3), 0, 1); d.wig = Math.max(0, (d.wig || 0) - dt * 2); } fx.step(dt); if (doors.every(d => d.open)) { allT += dt; if (allT > 4) { doors.forEach(d => d.open = false); allT = 0; setTimeout(build, 400); } } },
      draw(c) {
        const g = geo();
        doors.forEach((d, k) => {
          const i = k % cols, j = Math.floor(k / cols), x = g.pad + i * g.w + 5, y = g.top + j * g.h + 5, w = g.w - 10, h = g.h - 10;
          c.fillStyle = '#05061a'; rrect(c, x, y, w, h, 12); c.fill();
          const s = Math.min(w, h) * 0.55 * (1 + Math.sin(d.wig * 15) * d.wig * 0.2);
          c.globalAlpha = d.o; c.font = `${s}px system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(d.t, x + w / 2, y + h / 2 + 2); c.globalAlpha = 1;
          const dw = w * (1 - d.o);
          if (dw > 1) { c.fillStyle = d.c; rrect(c, x, y, dw, h, 12); c.fill(); c.fillStyle = 'rgba(0,0,0,.25)'; rrect(c, x + 4, y + 4, Math.max(0, dw - 8), h - 8, 9); c.fill();
            if (d.o < 0.5) { c.fillStyle = '#fff'; c.font = `700 ${Math.min(w, h) * 0.38}px "Baloo 2",system-ui`; c.fillText(d.n, x + dw / 2, y + h / 2 + 3); } }
        });
        for (const p of fx.a) { c.globalAlpha = p.life; disc(c, p.x, p.y, p.r, p.c); }
        c.globalAlpha = 1;
      } };
  } });

// ---------- Starlight Ride ----------
add({ id: 'starlight', name: 'Starlight Ride', page: 0,
  icon: `<rect width="100" height="100" fill="#141a33"/><path d="M40 30 l26-6 M44 24 l6 10 M52 22 l6 10 M60 20 l6 10" stroke="#5df24a" stroke-width="3" fill="none"/><path d="M34 22 l2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1z" fill="#ffd31f"/><path d="M14 66 L22 50 Q26 44 34 44 L62 44 Q70 44 76 52 L86 58 Q90 60 90 66 L90 70 L14 70 Z" fill="none" stroke="#ff4f8b" stroke-width="4" stroke-linejoin="round"/><path d="M30 50 h14 v8 h-18z M50 50 h12 l6 8 h-18z" fill="none" stroke="#22d3ee" stroke-width="3"/><circle cx="30" cy="72" r="8" fill="#141a33" stroke="#22d3ee" stroke-width="4"/><circle cx="72" cy="72" r="8" fill="#141a33" stroke="#22d3ee" stroke-width="4"/><path d="M52 60 a3 3 0 0 1 6 0 l-3 4z" fill="#ff4f8b"/>`,
  make(E) {
    let carX = E.W / 2, target = E.W / 2, off = 0, bounce = 0, hue = 330;
    const stars = [], sky = [], trees = [];
    for (let i = 0; i < 80; i++) sky.push({ x: R(E.W), y: R(E.H * 0.7), r: R(0.5, 1.8), t: R(TAU) });
    for (let i = 0; i < 6; i++) trees.push({ x: i * 120 + R(40), h: R(50, 90), c: pick(['#5df24a', '#22d3ee', '#ff4fd8']) });
    return {
      bg: '#070b1d',
      down(p) {
        const road = E.H * 0.8;
        if (p.y > road - 90) { if (Math.abs(p.x - carX) < 80) { bounce = 1; hue = (hue + 60) % 360; tone2(); } else target = p.x; }
        else { stars.push({ x: p.x, y: p.y, s: 0, t: 0, c: pick(NEON) }); snd.chime(); if (stars.length > 40) stars.shift(); }
      },
      move(p) { if (p.y > E.H * 0.8 - 90) target = p.x; },
      step(dt) { off += dt * 90 * E.k; carX = lerp(carX, target, dt * 3); bounce = Math.max(0, bounce - dt * 2); for (const s of stars) { s.t += dt; s.s = Math.min(1, s.s + dt * 3); } for (const s of sky) s.t += dt * 2; },
      draw(c) {
        const road = E.H * 0.8;
        for (const s of sky) { c.globalAlpha = 0.4 + 0.4 * Math.sin(s.t); disc(c, s.x, s.y, s.r, '#fff'); } c.globalAlpha = 1;
        for (const s of stars) { const r = 16 * s.s * (1 + 0.15 * Math.sin(s.t * 6)); halo(c, s.x, s.y, r * 3, s.c, 0.6); star(c, s.x, s.y, r, r * 0.45, 5, -Math.PI / 2 + s.t); c.fillStyle = s.c; c.fill(); }
        // neon trees scrolling
        c.lineWidth = 3; c.lineJoin = 'round';
        trees.forEach(t => { let x = ((t.x - off * 0.6) % (E.W + 200) + E.W + 200) % (E.W + 200) - 100; c.strokeStyle = t.c; c.beginPath(); c.moveTo(x - 24, road - 6); c.lineTo(x, road - 6 - t.h); c.lineTo(x + 24, road - 6); c.closePath(); c.stroke(); });
        c.strokeStyle = '#3b82f6'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, road); c.lineTo(E.W, road); c.stroke();
        c.strokeStyle = '#3b82f666'; c.setLineDash([24, 22]); c.lineDashOffset = off; c.beginPath(); c.moveTo(0, road + 26); c.lineTo(E.W, road + 26); c.stroke(); c.setLineDash([]);
        // car
        const by = -Math.abs(Math.sin(bounce * 10)) * 18 * bounce, x = carX, y = road - 16 + by, col = hsl(hue, 100, 62);
        c.save(); c.translate(x, y); c.lineWidth = 4; c.strokeStyle = col; c.shadowColor = col; c.shadowBlur = 12;
        c.beginPath(); c.moveTo(-70, 0); c.lineTo(-62, -26); c.quadraticCurveTo(-56, -38, -40, -38); c.lineTo(16, -38); c.quadraticCurveTo(30, -38, 40, -24); c.lineTo(62, -16); c.quadraticCurveTo(70, -12, 70, -4); c.lineTo(70, 0); c.closePath(); c.stroke();
        c.strokeStyle = '#22d3ee'; c.shadowColor = '#22d3ee'; c.lineWidth = 3; c.strokeRect(-46, -32, 26, 16); c.beginPath(); c.moveTo(-12, -32); c.lineTo(14, -32); c.lineTo(28, -16); c.lineTo(-12, -16); c.closePath(); c.stroke();
        // tree on the roof
        c.strokeStyle = '#5df24a'; c.shadowColor = '#5df24a'; c.beginPath(); c.moveTo(-40, -46); c.lineTo(20, -52); c.moveTo(-30, -52); c.lineTo(-24, -40); c.moveTo(-14, -54); c.lineTo(-8, -42); c.moveTo(2, -56); c.lineTo(8, -44); c.stroke();
        c.shadowBlur = 0;
        [-40, 42].forEach(wx => { disc(c, wx, 2, 13, '#070b1d'); ring(c, wx, 2, 13, '#22d3ee', 4); const a = off / 13; c.strokeStyle = '#22d3ee'; c.lineWidth = 2; c.beginPath(); c.moveTo(wx + Math.cos(a) * 9, 2 + Math.sin(a) * 9); c.lineTo(wx - Math.cos(a) * 9, 2 - Math.sin(a) * 9); c.stroke(); });
        c.restore();
      } };
    function tone2() { PGC.tone(392, 0.15, 'square', 0.07); setTimeout(() => PGC.tone(392, 0.2, 'square', 0.07), 180); }
  } });

// ---------- Pumpkin Party ----------
function drawPumpkin(c, x, y, r, lit, wob = 0) {
  c.save(); c.translate(x, y); c.rotate(Math.sin(wob * 20) * wob * 0.2);
  const g = '#ff7a12';
  [-0.55, 0.55, -0.28, 0.28, 0].forEach((o, i) => { c.fillStyle = i < 2 ? '#d85a0a' : i < 4 ? '#ef6c0e' : g; c.beginPath(); c.ellipse(o * r, 0, r * 0.55, r * 0.85, 0, 0, TAU); c.fill(); });
  c.fillStyle = '#3f8a2a'; rrect(c, -r * 0.1, -r * 1.05, r * 0.2, r * 0.32, 4); c.fill();
  const f = `rgba(255,${200 + lit * 55},${60 + lit * 120},1)`; c.fillStyle = f; c.shadowColor = '#ffd31f'; c.shadowBlur = 10 + lit * 20;
  c.beginPath(); c.moveTo(-r * 0.45, -r * 0.1); c.lineTo(-r * 0.2, -r * 0.42); c.lineTo(-r * 0.08, -r * 0.1); c.fill();
  c.beginPath(); c.moveTo(r * 0.45, -r * 0.1); c.lineTo(r * 0.2, -r * 0.42); c.lineTo(r * 0.08, -r * 0.1); c.fill();
  c.beginPath(); c.moveTo(-r * 0.55, r * 0.15); c.quadraticCurveTo(0, r * 0.75, r * 0.55, r * 0.15); c.quadraticCurveTo(0, r * 0.4, -r * 0.55, r * 0.15); c.fill();
  c.shadowBlur = 0; c.restore();
}
add({ id: 'pumpkin', name: 'Pumpkin Party', page: 0,
  icon: `<rect width="100" height="100" fill="#1c1a2c"/><ellipse cx="38" cy="62" rx="18" ry="26" fill="#d85a0a"/><ellipse cx="62" cy="62" rx="18" ry="26" fill="#d85a0a"/><ellipse cx="50" cy="62" rx="20" ry="27" fill="#ff7a12"/><rect x="47" y="30" width="6" height="10" fill="#3f8a2a"/><path d="M36 56 l6-8 4 8z M64 56 l-6-8-4 8z M34 66 q16 16 32 0 q-16 8-32 0z" fill="#ffe16b"/><path d="M14 40 q0-22 14-22 q14 0 14 22 l-4-3-3 4-4-4-3 4-4-4z" fill="#fff"/><circle cx="23" cy="28" r="2.5" fill="#222"/><circle cx="32" cy="28" r="2.5" fill="#222"/><path d="M72 18 q8-8 16 0 q-4 0-8 4 q-4-4-8-4z" fill="#a855f7"/>`,
  make(E) {
    const ps = [], ghosts = [], sp = new Parts();
    return {
      bg: '#120c24',
      down(p) {
        for (const q of ps) if (Math.hypot(q.x - p.x, q.y - p.y) < q.r) { q.wob = 1; q.lit = 1; ghosts.push({ x: q.x, y: q.y - q.r, t: 0, s: R(0.8, 1.2) }); PGC.tone(220, 0.5, 'sine', 0.15, 1.8); return; }
        ps.push({ x: p.x, y: p.y, r: R(34, 56), s: 0, wob: 0.6, lit: 1 }); if (ps.length > 14) ps.shift(); snd.boing();
        for (let i = 0; i < 14; i++) { const a = R(TAU), v = R(60, 180); sp.add({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 2, max: 0.8, r: R(2, 4), c: pick(['#ff8a1f', '#ffd31f', '#a855f7']) }); }
      },
      step(dt) { for (const q of ps) { q.s = Math.min(1, q.s + dt * 4); q.wob = Math.max(0, q.wob - dt * 1.5); q.lit = Math.max(0.2, q.lit - dt * 0.6); } for (let i = ghosts.length - 1; i >= 0; i--) { const g = ghosts[i]; g.t += dt; g.y -= 50 * dt; if (g.t > 4) ghosts.splice(i, 1); } sp.step(dt); },
      draw(c) {
        for (const q of ps) { const s = q.s < 1 ? 1 + Math.sin(q.s * Math.PI) * 0.25 : 1; halo(c, q.x, q.y, q.r * 2.4, '#ff8a1f', 0.25 + q.lit * 0.3); drawPumpkin(c, q.x, q.y, q.r * s * Math.min(1, q.s * 1.5), q.lit, q.wob); }
        for (const g of ghosts) { const a = Math.min(1, 4 - g.t), x = g.x + Math.sin(g.t * 3) * 20, y = g.y, r = 26 * g.s; c.globalAlpha = a * 0.92; c.fillStyle = '#fff';
          c.beginPath(); c.arc(x, y, r, Math.PI, 0); c.lineTo(x + r, y + r * 1.2); for (let k = 0; k < 4; k++) c.lineTo(x + r - (k + 0.5) * r / 2, y + r * (k % 2 ? 1.2 : 0.9)); c.lineTo(x - r, y + r * 1.2); c.fill();
          disc(c, x - r * 0.35, y - r * 0.1, r * 0.13, '#222'); disc(c, x + r * 0.35, y - r * 0.1, r * 0.13, '#222'); disc(c, x, y + r * 0.35, r * 0.15, '#222'); c.globalAlpha = 1; }
        for (const p of sp.a) { c.globalAlpha = p.life; disc(c, p.x, p.y, p.r, p.c); } c.globalAlpha = 1;
      } };
  } });

// ---------- Cauldron ----------
add({ id: 'cauldron', name: 'Cauldron', page: 0,
  icon: `<rect width="100" height="100" fill="#1d3a33"/><circle cx="40" cy="30" r="8" fill="none" stroke="#5df24a" stroke-width="3"/><circle cx="58" cy="18" r="10" fill="none" stroke="#5df24a" stroke-width="3"/><path d="M76 22 l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#ffe16b"/><ellipse cx="50" cy="48" rx="34" ry="8" fill="#6cff5a"/><path d="M18 50 Q14 90 50 90 Q86 90 82 50 Z" fill="#3a2c52"/><ellipse cx="50" cy="48" rx="34" ry="6" fill="none" stroke="#2a1f3d" stroke-width="5"/><circle cx="42" cy="66" r="5" fill="#fff"/><circle cx="58" cy="66" r="5" fill="#fff"/><circle cx="42" cy="67" r="2.5" fill="#222"/><circle cx="58" cy="67" r="2.5" fill="#222"/><path d="M47 74 q3 3 6 0" fill="#ff6b8a"/>`,
  make(E) {
    const parts = new Parts(); let hue = 110, puff = 0, t = 0, eye = { x: 0, y: 0 };
    const pot = () => ({ x: E.W / 2, y: E.H * 0.78, r: Math.min(E.W * 0.32, 150) });
    const shoot = (p, n) => { const c = pot(); for (let i = 0; i < n; i++) { const a = Math.atan2(p.y - c.y, p.x - c.x) + R(-0.25, 0.25), v = R(250, 500) * E.k; parts.add({ x: c.x + R(-c.r * 0.5, c.r * 0.5), y: c.y - c.r * 0.35, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 120, drag: 1, max: R(1, 1.8), r: R(3, 7), c: hsl(hue + R(-40, 40), 100, 60), st: Math.random() < 0.3 }); } };
    return {
      bg: '#0b1612',
      down(p) { hue = (hue + R(60, 140)) % 360; puff = 1; shoot(p, 30 * E.k); snd.note(RI(4, 10), 'sine', 0.5); PGC.tone(150, 0.3, 'sine', 0.15, 2); eye = p; },
      move(p) { shoot(p, 2 * E.k); eye = p; },
      step(dt) { t += dt; puff = Math.max(0, puff - dt); parts.step(dt); const c = pot(); if (Math.random() < dt * 8) parts.add({ x: c.x + R(-c.r * 0.6, c.r * 0.6), y: c.y - c.r * 0.35, vy: -R(30, 70), vx: R(-10, 10), max: R(1.5, 3), r: R(5, 14), c: hsl(hue, 100, 60), bub: 1 }); },
      draw(c) {
        const P = pot(); c.globalCompositeOperation = 'lighter';
        for (const p of parts.a) { c.globalAlpha = Math.min(1, p.life * 1.5); if (p.bub) ring(c, p.x, p.y, p.r, p.c, 2.5); else if (p.st) { star(c, p.x, p.y, p.r * 1.6, p.r * 0.7); c.fillStyle = p.c; c.fill(); } else { halo(c, p.x, p.y, p.r * 3, p.c, 0.6); disc(c, p.x, p.y, p.r * 0.6, '#fff'); } }
        c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
        halo(c, P.x, P.y - P.r * 0.35, P.r * 2.4, hsl(hue, 100, 55), 0.35 + puff * 0.4);
        c.fillStyle = hsl(hue, 90, 55); c.beginPath(); c.ellipse(P.x, P.y - P.r * 0.35, P.r * 0.95, P.r * 0.2, 0, 0, TAU); c.fill();
        c.fillStyle = '#3a2c52'; c.beginPath(); c.moveTo(P.x - P.r, P.y - P.r * 0.32); c.quadraticCurveTo(P.x - P.r * 1.15, P.y + P.r * 0.9, P.x, P.y + P.r * 0.9); c.quadraticCurveTo(P.x + P.r * 1.15, P.y + P.r * 0.9, P.x + P.r, P.y - P.r * 0.32); c.fill();
        c.strokeStyle = '#2a1f3d'; c.lineWidth = 12; c.beginPath(); c.ellipse(P.x, P.y - P.r * 0.35, P.r, P.r * 0.2, 0, 0, TAU); c.stroke();
        const a = Math.atan2(eye.y - P.y, eye.x - P.x), ex = Math.cos(a) * 5, ey = Math.sin(a) * 5;
        [-1, 1].forEach(s => { disc(c, P.x + s * P.r * 0.25, P.y + P.r * 0.2, P.r * 0.14, '#fff'); disc(c, P.x + s * P.r * 0.25 + ex, P.y + P.r * 0.2 + ey, P.r * 0.07, '#222'); });
        c.fillStyle = '#ff6b8a'; c.beginPath(); c.arc(P.x, P.y + P.r * 0.42, P.r * 0.08 + puff * 6, 0, Math.PI); c.fill();
      } };
  } });

// ---------- Spider Fun ----------
add({ id: 'spider', name: 'Spider Fun', page: 0,
  icon: `<rect width="100" height="100" fill="#2a1c3e"/>${[0,1,2,3,4,5,6,7].map(i=>{const a=i*Math.PI/4;return `<line x1="50" y1="50" x2="${50+Math.cos(a)*48}" y2="${50+Math.sin(a)*48}" stroke="#c9b6ff" stroke-width="2"/>`}).join('')}${[14,26,38].map(r=>`<circle cx="50" cy="50" r="${r}" fill="none" stroke="#c9b6ff" stroke-width="2"/>`).join('')}<line x1="50" y1="0" x2="50" y2="40" stroke="#fff" stroke-width="2"/><g stroke="#8a3a12" stroke-width="3">${[-1,1].map(s=>`<path d="M50 54 l${s*16} -10 l${s*6} -6 M50 56 l${s*18} 0 l${s*6} 6 M50 58 l${s*14} 12 l${s*4} 8"/>`).join('')}</g><circle cx="50" cy="56" r="13" fill="#ff7a1f"/><circle cx="45" cy="53" r="3" fill="#fff"/><circle cx="55" cy="53" r="3" fill="#fff"/><circle cx="45" cy="53" r="1.5" fill="#222"/><circle cx="55" cy="53" r="1.5" fill="#222"/><path d="M45 60 q5 4 10 0" stroke="#222" stroke-width="2" fill="none"/><circle cx="12" cy="32" r="3" fill="#ff4f8b"/><circle cx="88" cy="40" r="3" fill="#ffd31f"/><circle cx="20" cy="76" r="3" fill="#22d3ee"/>`,
  make(E) {
    let sx = E.W / 2, sy = E.H * 0.4, vx = 0, vy = 0, tx = sx, ty = sy, t = 0, shake = 0;
    const dew = [];
    const web = () => ({ x: E.W / 2, y: E.H * 0.45, r: Math.min(E.W, E.H) * 0.48 });
    return {
      bg: '#120a20',
      down(p) { tx = p.x; ty = p.y; shake = 1; const w = web(); const a = Math.atan2(p.y - w.y, p.x - w.x), d = Math.hypot(p.x - w.x, p.y - w.y); const sa = Math.round(a / (TAU / 12)) * (TAU / 12), sr = Math.max(1, Math.round(d / (w.r / 6))) * (w.r / 6); dew.push({ x: w.x + Math.cos(sa) * sr, y: w.y + Math.sin(sa) * sr, c: pick(NEON), t: 0 }); if (dew.length > 30) dew.shift(); snd.noteAt(p.x, E.W, 'sine', 0.6); },
      move(p) { tx = p.x; ty = p.y; },
      step(dt) { t += dt; vx += (tx - sx) * 12 * dt; vy += (ty - sy) * 12 * dt; vx *= 0.92; vy *= 0.92; sx += vx * dt; sy += vy * dt; shake = Math.max(0, shake - dt * 1.5); for (const d of dew) d.t += dt; },
      draw(c) {
        const w = web(), sh = Math.sin(t * 40) * shake * 4;
        c.strokeStyle = 'rgba(210,195,255,.55)'; c.lineWidth = 1.5;
        for (let i = 0; i < 12; i++) { const a = i * TAU / 12; c.beginPath(); c.moveTo(w.x, w.y); c.lineTo(w.x + Math.cos(a) * w.r * 1.3, w.y + Math.sin(a) * w.r * 1.3 + sh); c.stroke(); }
        for (let k = 1; k <= 6; k++) { const r = k * w.r / 6; c.beginPath(); for (let i = 0; i <= 12; i++) { const a = i * TAU / 12; const x = w.x + Math.cos(a) * r, y = w.y + Math.sin(a) * r + sh * (k / 6); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
        for (const d of dew) { halo(c, d.x, d.y + sh, 22, d.c, 0.7 + 0.3 * Math.sin(d.t * 4)); disc(c, d.x, d.y + sh, 5, '#fff'); }
        c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(sx, 0); c.lineTo(sx, sy - 20); c.stroke();
        c.strokeStyle = '#8a3a12'; c.lineWidth = 5; c.lineCap = 'round';
        for (let s = -1; s <= 1; s += 2) for (let i = 0; i < 4; i++) { const wg = Math.sin(t * 8 + i) * 6; const a = -0.6 + i * 0.45; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + s * Math.cos(a) * 34, sy + Math.sin(a) * 24 + wg); c.lineTo(sx + s * Math.cos(a) * 50, sy + Math.sin(a) * 24 + 18 + wg); c.stroke(); }
        disc(c, sx, sy, 26, '#ff7a1f'); disc(c, sx, sy - 6, 22, '#ff8f33');
        const bl = Math.sin(t * 1.3) > 0.97;
        [-1, 1].forEach(s => { if (bl) { c.fillStyle = '#222'; c.fillRect(sx + s * 9 - 6, sy - 9, 12, 3); } else { disc(c, sx + s * 9, sy - 8, 7, '#fff'); disc(c, sx + s * 9 + vx * 0.004, sy - 8 + vy * 0.004, 3.5, '#222'); } });
        c.strokeStyle = '#222'; c.lineWidth = 3; c.beginPath(); c.arc(sx, sy + 4, 8, 0.3, Math.PI - 0.3); c.stroke();
        disc(c, sx - 16, sy + 4, 4, '#ff6b8a'); disc(c, sx + 16, sy + 4, 4, '#ff6b8a');
      } };
  } });

// ---------- Confetti ----------
add({ id: 'confetti', name: 'Confetti', page: 0,
  icon: `<rect width="100" height="100" fill="#251b36"/><rect x="50" y="10" width="10" height="24" rx="2" fill="#ffd31f" transform="rotate(20 55 22)"/><rect x="8" y="44" width="14" height="24" rx="2" fill="#ff3b6b" transform="rotate(-30 15 56)"/><rect x="60" y="44" width="20" height="16" rx="2" fill="#5df24a" transform="rotate(-20 70 52)"/><rect x="40" y="70" width="18" height="16" rx="2" fill="#d946ef"/><path d="M76 40 l18-18" stroke="#3b82f6" stroke-width="10" stroke-linecap="round"/>`,
  make(E) {
    const ps = new Parts();
    const burst = (x, y, n, up) => { for (let i = 0; i < n; i++) { const a = up ? -Math.PI / 2 + R(-0.9, 0.9) : R(TAU), v = R(150, 520) * E.k; ps.add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 420, drag: 1.6, max: R(2.5, 4), w: R(6, 12), h: R(10, 18), c: pick(NEON), rot: R(TAU), spin: R(-8, 8), fl: R(TAU) }); } };
    return {
      bg: '#0d0a18',
      down(p) { burst(p.x, p.y, 70 * E.k, false); snd.pop(); setTimeout(snd.chime, 60); p.acc = 0; },
      move(p) { p.acc += Math.hypot(p.dx, p.dy); if (p.acc > 25) { p.acc = 0; burst(p.x, p.y, 6, true); } },
      step(dt) { ps.step(dt); for (const p of ps.a) { p.fl += dt * 9; p.vx += Math.sin(p.fl) * 30 * dt; } },
      draw(c) { for (const p of ps.a) { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.scale(Math.cos(p.fl), 1); c.globalAlpha = Math.min(1, p.life * 3); c.fillStyle = p.c; c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); c.restore(); } }
    };
  } });

// ---------- Rubber Bands ----------
add({ id: 'bands', name: 'Rubber Bands', page: 0,
  icon: `<rect width="100" height="100" fill="#1a1530"/>${['#ff3b6b','#ffd31f','#3b82f6','#22d3ee','#5df24a','#a855f7'].map((c,i)=>`<path d="M${14+i*14} 0 Q${14+i*14+(i%2?8:-8)} 50 ${14+i*14} 100" stroke="${c}" stroke-width="6" fill="none"/>`).join('')}`,
  make(E) {
    let bands = [];
    function build() { const n = 8; bands = []; for (let i = 0; i < n; i++) bands.push({ x: (i + 0.5) * E.W / n, amp: 0, ph: 0, c: NEON[i], hold: null, note: 12 - i }); }
    build();
    return {
      bg: '#08060f', resize: build,
      down(p) { for (const b of bands) if (Math.abs(p.x - b.x) < 24) { b.hold = p; } },
      move(p) {
        for (const b of bands) {
          if (b.hold === p) { if (Math.abs(p.x - b.x) > 80) { b.hold = null; b.amp = clamp(p.x - b.x, -80, 80); snd.note(b.note, 'triangle', 0.8); } continue; }
          if ((p.px - b.x) * (p.x - b.x) < 0) { b.amp = clamp(p.vx * 0.05, -60, 60) || 30; b.ph = 0; snd.note(b.note, 'triangle', 0.8); }
        }
      },
      up(p) { for (const b of bands) if (b.hold === p) { b.amp = clamp(p.x - b.x, -80, 80); b.hold = null; snd.note(b.note, 'triangle', 0.8); } },
      step(dt) { for (const b of bands) { b.ph += dt * 28; b.amp *= Math.pow(0.08, dt); } },
      draw(c) {
        c.lineCap = 'round'; c.globalCompositeOperation = 'lighter';
        for (const b of bands) {
          let cx, cy;
          if (b.hold) { cx = b.hold.x; cy = b.hold.y; } else { cx = b.x + b.amp * Math.cos(b.ph) * 2; cy = E.H / 2; }
          for (const [w, a] of [[16, 0.18], [6, 1]]) { c.globalAlpha = a; c.strokeStyle = b.c; c.lineWidth = w; c.beginPath(); c.moveTo(b.x, -10); c.quadraticCurveTo(cx * 2 - b.x, cy * 2 - E.H / 2, b.x, E.H + 10); c.stroke(); }
        }
        c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      } };
  } });

// ---------- Ball pit ----------
add({ id: 'ballpit', name: 'Ball pit', page: 0,
  icon: `<rect width="100" height="100" fill="#1a1a2e"/>${Array.from({length:18},(_, i)=>{const r=i<6?0:i<12?1:2;const c=i%6;return `<circle cx="${12+c*15+(r%2)*7}" cy="${88-r*14}" r="8" fill="${['#ff3b6b','#ffd31f','#5df24a','#22d3ee','#a855f7','#ff8a1f'][(i*5)%6]}"/>`}).join('')}`,
  make(E) {
    let bs = [], touches = new Set();
    function build() { bs = []; const r = Math.max(14, E.W / 16); const n = Math.floor(70 * Math.min(1.3, E.k)); for (let i = 0; i < n; i++) bs.push({ x: R(r, E.W - r), y: R(E.H * 0.3, E.H - r), vx: 0, vy: 0, r: r * R(0.9, 1.1), c: pick(NEON) }); }
    build();
    return {
      bg: '#0a0a16', resize: build,
      down(p) { touches.add(p); for (const b of bs) { const dx = b.x - p.x, dy = b.y - p.y, d = Math.hypot(dx, dy); if (d < 140) { b.vy -= (140 - d) * 6; b.vx += dx * 3; } } snd.boing(); },
      up(p) { touches.delete(p); },
      step(dt) {
        dt = Math.min(dt, 1 / 30);
        for (const b of bs) {
          b.vy += 900 * dt;
          for (const p of touches) { const dx = b.x - p.x, dy = b.y - p.y, d = Math.hypot(dx, dy) || 1; if (d < 90) { b.vx += dx / d * 2500 * dt; b.vy += dy / d * 2500 * dt; } }
          b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= 0.995;
          if (b.y > E.H - b.r) { b.y = E.H - b.r; b.vy *= -0.4; b.vx *= 0.9; }
          if (b.x < b.r) { b.x = b.r; b.vx *= -0.6; } if (b.x > E.W - b.r) { b.x = E.W - b.r; b.vx *= -0.6; } if (b.y < b.r) { b.y = b.r; b.vy *= -0.5; }
        }
        for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
          const a = bs[i], b = bs[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), m = a.r + b.r;
          if (d < m && d > 0) { const o = (m - d) / 2, nx = dx / d, ny = dy / d; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o; const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rv < 0) { const imp = -rv * 0.6; a.vx -= nx * imp; a.vy -= ny * imp; b.vx += nx * imp; b.vy += ny * imp; } }
        }
      },
      draw(c) { for (const b of bs) { disc(c, b.x, b.y, b.r, b.c); c.globalAlpha = 0.35; disc(c, b.x - b.r * 0.3, b.y - b.r * 0.35, b.r * 0.35, '#fff'); c.globalAlpha = 1; } }
    };
  } });

// ---------- Burst ----------
add({ id: 'burst', name: 'Burst', page: 0,
  icon: `<rect width="100" height="100" fill="#26182e"/><circle cx="50" cy="50" r="36" fill="none" stroke="#7a2a48" stroke-width="3"/>${Array.from({length:12},(_, i)=>{const a=i*Math.PI/6;return `<circle cx="${50+Math.cos(a)*30}" cy="${50+Math.sin(a)*30}" r="${i%2?5:7}" fill="${['#ff3b6b','#ffd31f','#5df24a','#22d3ee','#a855f7','#ff8a1f'][i%6]}"/>`}).join('')}${Array.from({length:6},(_, i)=>{const a=i*Math.PI/3+.5;return `<circle cx="${50+Math.cos(a)*16}" cy="${50+Math.sin(a)*16}" r="4" fill="${['#ffd31f','#22d3ee','#ff4fd8'][i%3]}"/>`}).join('')}<circle cx="50" cy="50" r="9" fill="#fff"/>`,
  make(E) {
    const ps = new Parts(), flashes = [];
    const go = (x, y) => { [[20, 340], [12, 190]].forEach(([n, v]) => { const off = R(TAU); for (let i = 0; i < n; i++) { const a = off + i * TAU / n; ps.add({ x, y, vx: Math.cos(a) * v * E.k, vy: Math.sin(a) * v * E.k, drag: 2.6, max: 1.3, r: R(5, 10), c: NEON[i % 8] }); } }); flashes.push({ x, y, t: 0 }); snd.pop(); snd.note(RI(6, 14), 'triangle', 0.4); };
    return {
      bg: '#08060e',
      down(p) { go(p.x, p.y); p.acc = 0; },
      move(p) { p.acc += Math.hypot(p.dx, p.dy); if (p.acc > 110) { p.acc = 0; go(p.x, p.y); } },
      step(dt) { ps.step(dt); for (let i = flashes.length - 1; i >= 0; i--) if ((flashes[i].t += dt) > 0.4) flashes.splice(i, 1); },
      draw(c) { for (const f of flashes) { c.globalAlpha = 1 - f.t / 0.4; disc(c, f.x, f.y, 14 + f.t * 50, '#fff'); } c.globalCompositeOperation = 'lighter'; for (const p of ps.a) { c.globalAlpha = Math.min(1, p.life * 1.6); halo(c, p.x, p.y, p.r * 2.5, p.c, 0.5); disc(c, p.x, p.y, p.r * (0.5 + p.life * 0.5), p.c); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
    };
  } });

// ---------- Voronoi ----------
add({ id: 'voronoi', name: 'Voronoi', page: 0,
  icon: `<rect width="100" height="100" fill="#d946ef"/><path d="M0 0 H52 L44 52 L0 40Z" fill="#ff4b5c"/><path d="M52 0 H100 V60 L58 50Z" fill="#3fe0b0"/><path d="M58 50 L100 60 V100 H70Z" fill="#d6f03c"/><path d="M0 40 L44 52 L58 50 L70 100 H0Z" fill="#c43cf0"/><path d="M52 0 L44 52 L58 50 L70 100 M0 40 L44 52 M58 50 L100 60" stroke="#111" stroke-width="5" fill="none"/>`,
  make(E) {
    const seeds = [], sc = 5; let lw, lh, img, off, offc;
    const rgb = h => { const c = document.createElement('canvas').getContext('2d'); c.fillStyle = h; c.fillRect(0, 0, 1, 1); return [...c.getImageData(0, 0, 1, 1).data]; };
    function build() { lw = Math.ceil(E.W / sc); lh = Math.ceil(E.H / sc); off = document.createElement('canvas'); off.width = lw; off.height = lh; offc = off.getContext('2d'); img = offc.createImageData(lw, lh); }
    build();
    for (let i = 0; i < 10; i++) seeds.push({ x: R(E.W), y: R(E.H), vx: R(-20, 20), vy: R(-20, 20), c: rgb(pick(NEON)), pulse: 0 });
    return {
      bg: '#000', resize: build,
      down(p) { seeds.push({ x: p.x, y: p.y, vx: R(-25, 25), vy: R(-25, 25), c: rgb(pick(NEON)), pulse: 1 }); if (seeds.length > 26) seeds.shift(); snd.note(RI(3, 15), 'sine', 0.5); },
      move(p) { let best = null, bd = 1e9; for (const s of seeds) { const d = Math.hypot(s.x - p.x, s.y - p.y); if (d < bd) { bd = d; best = s; } } if (best && bd < 80) { best.x = lerp(best.x, p.x, 0.3); best.y = lerp(best.y, p.y, 0.3); } },
      step(dt) { for (const s of seeds) { s.x += s.vx * dt * E.k; s.y += s.vy * dt * E.k; if (s.x < 0 || s.x > E.W) s.vx *= -1; if (s.y < 0 || s.y > E.H) s.vy *= -1; s.pulse = Math.max(0, s.pulse - dt); } },
      draw(c) {
        const d = img.data, n = seeds.length, sx = seeds.map(s => s.x / sc), sy = seeds.map(s => s.y / sc);
        for (let y = 0; y < lh; y++) for (let x = 0; x < lw; x++) {
          let d1 = 1e9, d2 = 1e9, b = 0;
          for (let i = 0; i < n; i++) { const dx = x - sx[i], dy = y - sy[i], dd = dx * dx + dy * dy; if (dd < d1) { d2 = d1; d1 = dd; b = i; } else if (dd < d2) d2 = dd; }
          const edge = Math.min(1, (Math.sqrt(d2) - Math.sqrt(d1)) / 1.6), s = seeds[b], k = edge * (0.75 + 0.25 * Math.min(1, 6 / (Math.sqrt(d1) + 1)) + s.pulse * 0.3), o = (y * lw + x) * 4;
          d[o] = s.c[0] * k; d[o + 1] = s.c[1] * k; d[o + 2] = s.c[2] * k; d[o + 3] = 255;
        }
        offc.putImageData(img, 0, 0); c.imageSmoothingEnabled = true; c.drawImage(off, 0, 0, lw * sc, lh * sc);
      } };
  } });

// ---------- Beach ball ----------
add({ id: 'beachball', name: 'Beach ball', page: 0,
  icon: `<rect width="100" height="100" fill="#1d3a6e"/><g transform="translate(52 42)">${['#ff3b4f','#ff8a1f','#ffd31f','#3fe0b0','#3b82f6','#fff'].map((c,i)=>{const a1=i*Math.PI/3,a2=a1+Math.PI/3;return `<path d="M0 0 L${Math.cos(a1)*34} ${Math.sin(a1)*34} A34 34 0 0 1 ${Math.cos(a2)*34} ${Math.sin(a2)*34}Z" fill="${c}"/>`}).join('')}<circle r="7" fill="#fff"/></g><path d="M0 70 q12-8 25 0 t25 0 t25 0 t25 0 V100 H0Z" fill="#2f6fd6"/><circle cx="82" cy="84" r="5" fill="none" stroke="#fff" stroke-width="2"/>`,
  make(E) {
    const b = { x: E.W / 2, y: E.H * 0.35, vx: 120, vy: 0, r: Math.min(E.W * 0.2, 90), rot: 0, sq: 0 }; let grab = null, t = 0; const spl = new Parts();
    const water = () => E.H * 0.82;
    return {
      bg: '#0b1a3a',
      down(p) { if (Math.hypot(p.x - b.x, p.y - b.y) < b.r + 20) { grab = p; } else { const dx = b.x - p.x, dy = b.y - p.y, d = Math.hypot(dx, dy) || 1; b.vx += dx / d * 500; b.vy += dy / d * 500 - 200; snd.boing(); } },
      move(p) { if (grab === p) { b.x = p.x; b.y = p.y; b.vx = p.vx; b.vy = p.vy; } },
      up(p) { if (grab === p) { grab = null; b.vx = clamp(p.vx, -1500, 1500); b.vy = clamp(p.vy, -1500, 1500); } },
      step(dt) {
        t += dt; spl.step(dt); b.sq = Math.max(0, b.sq - dt * 3);
        if (grab) return;
        b.vy += 700 * dt * E.k; b.x += b.vx * dt; b.y += b.vy * dt; b.rot += b.vx * dt / b.r; b.vx *= 0.998;
        const wl = water() - b.r * 0.5;
        if (b.y > wl) { if (b.vy > 200) { snd.thud(); b.sq = 1; for (let i = 0; i < 16; i++) spl.add({ x: b.x + R(-b.r, b.r), y: water(), vx: R(-150, 150), vy: -R(150, 400), g: 900, max: 0.9, r: R(3, 6), c: '#9fd4ff' }); } b.y = wl; b.vy *= -0.62; b.vx *= 0.9; }
        if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * 0.8; snd.thud(); } if (b.x > E.W - b.r) { b.x = E.W - b.r; b.vx = -Math.abs(b.vx) * 0.8; snd.thud(); } if (b.y < b.r) { b.y = b.r; b.vy = Math.abs(b.vy); }
      },
      draw(c) {
        const g = c.createLinearGradient(0, 0, 0, E.H); g.addColorStop(0, '#0b1a3a'); g.addColorStop(1, '#1b3f7a'); c.fillStyle = g; c.fillRect(0, 0, E.W, E.H);
        c.save(); c.translate(b.x, b.y); c.scale(1 + b.sq * 0.12, 1 - b.sq * 0.12); c.rotate(b.rot);
        ['#ff3b4f', '#ff8a1f', '#ffd31f', '#3fe0b0', '#3b82f6', '#ffffff'].forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, b.r, i * TAU / 6, (i + 1) * TAU / 6); c.fill(); });
        disc(c, 0, 0, b.r * 0.16, '#fff'); c.restore();
        c.globalAlpha = 0.3; disc(c, b.x - b.r * 0.35, b.y - b.r * 0.4, b.r * 0.25, '#fff'); c.globalAlpha = 1;
        const wl = water(); c.fillStyle = 'rgba(47,111,214,.85)'; c.beginPath(); c.moveTo(0, E.H);
        for (let x = 0; x <= E.W; x += 10) c.lineTo(x, wl + Math.sin(x / 40 + t * 2) * 6); c.lineTo(E.W, E.H); c.fill();
        for (const p of spl.a) { c.globalAlpha = p.life; disc(c, p.x, p.y, p.r, p.c); } c.globalAlpha = 1;
      } };
  } });

// ---------- Neon Draw ----------
add({ id: 'neondraw', name: 'Neon Draw', page: 0,
  icon: `<rect width="100" height="100" fill="#1c1d2c"/><path d="M20 18 L80 30 L22 50 L80 62 L24 84" stroke="#a855f7" stroke-width="14" opacity=".35" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 18 L80 30" stroke="#d946ef" stroke-width="6" stroke-linecap="round"/><path d="M80 30 L22 50" stroke="#3b82f6" stroke-width="6" stroke-linecap="round"/><path d="M22 50 L80 62" stroke="#5df24a" stroke-width="6" stroke-linecap="round"/><path d="M80 62 L24 84" stroke="#ffd31f" stroke-width="6" stroke-linecap="round"/><circle cx="24" cy="84" r="5" fill="#fff"/>`,
  make(E) {
    const lines = []; let hue = R(360), t = 0;
    return {
      bg: '#04040a',
      down(p) { p.line = { pts: [{ x: p.x, y: p.y, h: hue, t }] }; lines.push(p.line); snd.note(RI(5, 12), 'sine', 0.3); },
      move(p) { if (!p.line) return; hue = (hue + Math.hypot(p.dx, p.dy) * 0.6) % 360; p.line.pts.push({ x: p.x, y: p.y, h: hue, t }); },
      step(dt) { t += dt; for (let i = lines.length - 1; i >= 0; i--) { const L = lines[i]; while (L.pts.length && t - L.pts[0].t > 3.5 / E.k * 1.4) L.pts.shift(); if (!L.pts.length && i < lines.length - 4) lines.splice(i, 1); } },
      draw(c) {
        c.lineCap = 'round'; c.lineJoin = 'round'; c.globalCompositeOperation = 'lighter';
        for (const L of lines) for (let i = 1; i < L.pts.length; i++) {
          const a = L.pts[i - 1], b = L.pts[i], age = 1 - (t - b.t) / 5;
          if (age <= 0) continue;
          c.strokeStyle = hsl(b.h, 100, 60);
          c.globalAlpha = 0.18 * age; c.lineWidth = 22; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
          c.globalAlpha = age; c.lineWidth = 6; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
        }
        c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      } };
  } });

// ---------- Blocks ----------
add({ id: 'blocks', name: 'Blocks', page: 0,
  icon: `<rect width="100" height="100" fill="#1d2a3a"/><rect x="12" y="66" width="40" height="22" rx="5" fill="#3b82f6"/><rect x="52" y="64" width="38" height="24" rx="5" fill="#ffd31f"/><rect x="22" y="40" width="54" height="24" rx="5" fill="#ff4f8b" transform="rotate(6 49 52)"/><rect x="40" y="12" width="36" height="26" rx="5" fill="#5df24a" transform="rotate(-8 58 25)"/>`,
  make(E) {
    let bl = [], clearing = 0;
    const spawn = (x) => { const w = R(50, 95), h = R(34, 50); bl.push({ x: clamp(x - w / 2, 4, E.W - w - 4), y: -h, w, h, vy: 0, c: pick(NEON), rest: false, sq: 0 }); };
    return {
      bg: '#0a1018',
      down(p) { if (!clearing) spawn(p.x); },
      step(dt) {
        if (clearing) { clearing -= dt; for (const b of bl) { b.vy += 1400 * dt; b.y += b.vy * dt; } if (clearing <= 0) { bl = []; clearing = 0; } return; }
        for (const b of bl) {
          b.sq = Math.max(0, b.sq - dt * 4);
          if (b.rest) continue;
          b.vy += 1200 * dt * E.k; let ny = b.y + b.vy * dt, floor = E.H - 6;
          for (const o of bl) if (o !== b && o.rest && o.x < b.x + b.w - 4 && o.x + o.w > b.x + 4) floor = Math.min(floor, o.y);
          if (ny + b.h >= floor) { ny = floor - b.h; b.rest = true; b.vy = 0; b.sq = 1; snd.thud(); snd.note(RI(2, 9), 'triangle', 0.2); }
          b.y = ny;
        }
        if (bl.some(b => b.rest && b.y < E.H * 0.25)) { clearing = 1.2; bl.forEach(b => { b.rest = false; b.vy = -R(100, 500); }); snd.whoosh(); }
      },
      draw(c) {
        for (const b of bl) { const s = b.sq * 0.12; c.save(); c.translate(b.x + b.w / 2, b.y + b.h); c.scale(1 + s, 1 - s); c.fillStyle = b.c; rrect(c, -b.w / 2, -b.h, b.w, b.h, 10); c.fill(); c.fillStyle = 'rgba(255,255,255,.28)'; rrect(c, -b.w / 2 + 6, -b.h + 5, b.w - 12, b.h * 0.3, 6); c.fill(); c.fillStyle = 'rgba(0,0,0,.15)'; rrect(c, -b.w / 2, -b.h * 0.25, b.w, b.h * 0.25, 8); c.fill(); c.restore(); }
      } };
  } });

// ---------- Rays ----------
add({ id: 'rays', name: 'Rays', page: 0,
  icon: `<rect width="100" height="100" fill="#22192e"/>${Array.from({length:16},(_, i)=>{const a=i*Math.PI/8;return `<line x1="${50+Math.cos(a)*14}" y1="${50+Math.sin(a)*14}" x2="${50+Math.cos(a)*(i%2?32:44)}" y2="${50+Math.sin(a)*(i%2?32:44)}" stroke="${['#ff3b6b','#ffd31f','#22d3ee','#ff8a1f'][i%4]}" stroke-width="5" stroke-linecap="round"/>`}).join('')}<circle cx="50" cy="50" r="9" fill="#fff"/>`,
  make(E) {
    const bursts = [];
    return {
      bg: '#07050c',
      down(p) { bursts.push({ x: p.x, y: p.y, t: 0, rot: R(TAU), n: RI(12, 20), c: [pick(NEON), pick(NEON), pick(NEON)] }); snd.chime(); p.acc = 0; },
      move(p) { p.acc += Math.hypot(p.dx, p.dy); if (p.acc > 120) { p.acc = 0; bursts.push({ x: p.x, y: p.y, t: 0, rot: R(TAU), n: RI(10, 16), c: [pick(NEON), pick(NEON), pick(NEON)] }); snd.note(RI(6, 14), 'sine', 0.4); } },
      step(dt) { for (let i = bursts.length - 1; i >= 0; i--) { const b = bursts[i]; b.t += dt * E.k; b.rot += dt * 0.8; if (b.t > 2.2) bursts.splice(i, 1); } },
      draw(c) {
        c.lineCap = 'round'; c.globalCompositeOperation = 'lighter';
        for (const b of bursts) {
          const e = Math.sin(Math.min(1, b.t / 2.2) * Math.PI), L = 40 + b.t * 160;
          for (let i = 0; i < b.n; i++) { const a = b.rot + i * TAU / b.n, l1 = L * (i % 2 ? 0.55 : 1) * 0.25, l2 = L * (i % 2 ? 0.6 : 1); c.strokeStyle = b.c[i % 3]; c.globalAlpha = e;
            c.lineWidth = 6; c.beginPath(); c.moveTo(b.x + Math.cos(a) * l1, b.y + Math.sin(a) * l1); c.lineTo(b.x + Math.cos(a) * l2, b.y + Math.sin(a) * l2); c.stroke(); }
          c.globalAlpha = e; disc(c, b.x, b.y, 10, '#fff'); halo(c, b.x, b.y, 50, b.c[0], e * 0.6);
        }
        c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      } };
  } });

// ---------- Topography ----------
add({ id: 'topo', name: 'Topography', page: 0,
  icon: `<rect width="100" height="100" fill="#3a3f1a"/>${[44,36,28,20,12].map((r,i)=>`<path d="M${50-r} 50 C${50-r} ${50-r*1.2} ${50+r*.6} ${50-r*1.1} ${50+r} ${50-r*.2} S${50+r*.3} ${50+r*1.2} ${50-r} 50Z" fill="none" stroke="${['#ff4f8b','#ffd31f','#9af03c','#5df24a','#d6f03c'][i]}" stroke-width="5"/>`).join('')}<path d="M44 46 q6-10 12 0 q4 8-6 10 q-10 0-6-10z" fill="#111"/>`,
  make(E) {
    const blobs = [];
    const COL = ['#5df24a', '#9af03c', '#d6f03c', '#ffd31f', '#ff8a1f', '#ff4f8b', '#d946ef'];
    const add1 = (x, y) => { blobs.push({ x, y, t: 0, s1: R(TAU), s2: R(TAU), s3: R(TAU) }); if (blobs.length > 40) blobs.shift(); };
    return {
      bg: '#0b0d06',
      down(p) { add1(p.x, p.y); snd.note(RI(3, 10), 'sine', 0.8); p.acc = 0; },
      move(p) { p.acc += Math.hypot(p.dx, p.dy); if (p.acc > 50) { p.acc = 0; add1(p.x, p.y); } },
      step(dt) { for (let i = blobs.length - 1; i >= 0; i--) if ((blobs[i].t += dt * E.k) > 4) blobs.splice(i, 1); },
      draw(c) {
        c.lineWidth = 3.5;
        for (const b of blobs) for (let k = 0; k < 7; k++) {
          const r = b.t * 50 - k * 18; if (r <= 2) continue;
          c.globalAlpha = Math.max(0, 1 - b.t / 4); c.strokeStyle = COL[k % COL.length]; c.beginPath();
          for (let i = 0; i <= 48; i++) { const a = i * TAU / 48, rr = r + Math.sin(a * 3 + b.s1) * r * 0.12 + Math.sin(a * 5 + b.s2 + b.t) * r * 0.06 + Math.sin(a * 2 + b.s3) * r * 0.1; const x = b.x + Math.cos(a) * rr, y = b.y + Math.sin(a) * rr; i ? c.lineTo(x, y) : c.moveTo(x, y); }
          c.stroke();
        }
        c.globalAlpha = 1;
      } };
  } });

// ---------- Aquarium ----------
add({ id: 'aquarium', name: 'Aquarium', page: 0,
  icon: `<rect width="100" height="100" fill="#1d4a7a"/><path d="M0 18 q12-8 25 0 t25 0 t25 0 t25 0" stroke="#7fe8ff" stroke-width="6" fill="none"/><ellipse cx="46" cy="52" rx="20" ry="12" fill="#ffd31f"/><path d="M26 52 l-14-10 v20z" fill="#ffd31f"/><circle cx="56" cy="49" r="3" fill="#222"/><ellipse cx="74" cy="80" rx="16" ry="9" fill="#ff4f8b"/><path d="M90 80 l10-7 v14z" fill="#ff4f8b"/><circle cx="80" cy="36" r="5" fill="none" stroke="#bfe8ff" stroke-width="2"/><circle cx="16" cy="82" r="6" fill="none" stroke="#bfe8ff" stroke-width="2"/>`,
  make(E) {
    const fish = [], food = [], bub = new Parts(); let t = 0;
    const FC = ['#ffd31f', '#ff4f8b', '#ff8a1f', '#22d3ee', '#a855f7', '#5df24a'];
    for (let i = 0; i < 7; i++) fish.push({ x: R(E.W), y: R(E.H * 0.2, E.H * 0.8), vx: R(-60, 60) || 40, vy: 0, s: R(0.7, 1.3), c: FC[i % 6], tx: R(E.W), ty: R(E.H * 0.2, E.H * 0.8), wig: R(TAU), happy: 0 });
    return {
      bg: '#0a2a4a',
      down(p) { for (let i = 0; i < 4; i++) food.push({ x: p.x + R(-14, 14), y: p.y + R(-8, 8), vy: R(20, 40) }); for (let i = 0; i < 5; i++) bub.add({ x: p.x, y: p.y, vx: R(-20, 20), vy: -R(40, 90), max: 2, r: R(2, 6) }); snd.note(RI(7, 13), 'sine', 0.3); },
      step(dt) {
        t += dt; bub.step(dt);
        for (const f of food) { f.y += f.vy * dt; if (f.y > E.H - 20) f.y = E.H - 20; }
        if (Math.random() < dt * 2) bub.add({ x: R(E.W), y: E.H, vx: 0, vy: -R(30, 70), max: 6, r: R(2, 5) });
        for (const f of fish) {
          f.happy = Math.max(0, f.happy - dt); f.wig += dt * (6 + f.happy * 20);
          let tx = f.tx, ty = f.ty, best = null, bd = 1e9;
          for (const q of food) { const d = Math.hypot(q.x - f.x, q.y - f.y); if (d < bd) { bd = d; best = q; } }
          if (best) { tx = best.x; ty = best.y; if (bd < 18 * f.s) { food.splice(food.indexOf(best), 1); f.happy = 1; snd.pop(); } }
          else if (Math.hypot(tx - f.x, ty - f.y) < 30) { f.tx = R(40, E.W - 40); f.ty = R(E.H * 0.15, E.H * 0.85); }
          const sp = (best ? 140 : 60) * E.k, a = Math.atan2(ty - f.y, tx - f.x);
          f.vx = lerp(f.vx, Math.cos(a) * sp, dt * 2); f.vy = lerp(f.vy, Math.sin(a) * sp, dt * 2); f.x += f.vx * dt; f.y += f.vy * dt;
        }
      },
      draw(c) {
        const g = c.createLinearGradient(0, 0, 0, E.H); g.addColorStop(0, '#0f4c7d'); g.addColorStop(1, '#06223f'); c.fillStyle = g; c.fillRect(0, 0, E.W, E.H);
        c.strokeStyle = '#7fe8ff'; c.lineWidth = 4; c.globalAlpha = 0.5; c.beginPath(); for (let x = 0; x <= E.W; x += 10) c.lineTo(x, 30 + Math.sin(x / 30 + t * 2) * 6); c.stroke(); c.globalAlpha = 1;
        c.lineCap = 'round';
        for (let i = 0; i < 9; i++) { const x = (i + 0.5) * E.W / 9; c.strokeStyle = i % 2 ? '#2fae6a' : '#4fd17e'; c.lineWidth = 7; c.beginPath(); c.moveTo(x, E.H); for (let k = 1; k <= 6; k++) c.lineTo(x + Math.sin(t * 1.5 + k * 0.7 + i) * k * 3, E.H - k * 18); c.stroke(); }
        for (const q of food) disc(c, q.x, q.y, 4, '#ffcf8a');
        for (const p of bub.a) ring(c, p.x, p.y, p.r, 'rgba(200,240,255,.7)', 1.5);
        for (const f of fish) {
          const dir = f.vx >= 0 ? 1 : -1, s = 22 * f.s;
          c.save(); c.translate(f.x, f.y); c.scale(dir, 1); c.rotate(clamp(f.vy / 200, -0.5, 0.5));
          c.fillStyle = f.c; c.beginPath(); const w = Math.sin(f.wig) * s * 0.3; c.moveTo(-s * 0.8, 0); c.lineTo(-s * 1.6, -s * 0.6 + w); c.lineTo(-s * 1.6, s * 0.6 + w); c.fill();
          c.beginPath(); c.ellipse(0, 0, s, s * 0.6, 0, 0, TAU); c.fill();
          c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.ellipse(s * 0.1, -s * 0.2, s * 0.6, s * 0.2, 0, 0, TAU); c.fill();
          disc(c, s * 0.5, -s * 0.12, s * 0.16, '#fff'); disc(c, s * 0.55, -s * 0.12, s * 0.09, '#222');
          if (f.happy > 0) { c.strokeStyle = '#222'; c.lineWidth = 2; c.beginPath(); c.arc(s * 0.6, s * 0.15, s * 0.15, 0, Math.PI); c.stroke(); }
          c.restore();
        }
      } };
  } });
}
