// Page 3 games: Prisms to Lightning, plus Rafa.
{
const { TAU, R, RI, pick, clamp, lerp, NEON, hsl, halo, disc, ring, rrect, star, heart, Parts, snd, add, rafa } = PGC;

// ---------- Prisms ----------
add({ id: 'prisms', name: 'Prisms', page: 2,
  icon: `<rect width="100" height="100" fill="#1f2a30"/><path d="M50 50 L100 30 M50 50 L90 100 M50 50 L0 70 M50 50 L20 0" stroke="#ffffff55" stroke-width="3"/><path d="M14 10 L42 28 L24 40Z" fill="#4fd1ff"/><path d="M70 4 L86 16 L66 30Z" fill="#ff4f7a"/><path d="M8 60 L38 48 L30 74Z" fill="#a855f7"/><path d="M56 66 L74 96 L48 84Z" fill="#5df27a"/><path d="M72 58 L98 64 L80 80Z" fill="#ffd31f"/><circle cx="50" cy="50" r="7" fill="#fff"/>`,
  make(E) {
    const sh = [], beams = [];
    const go = (x, y) => { const n = RI(7, 11); for (let i = 0; i < n; i++) { const a = i * TAU / n + R(-0.2, 0.2), v = R(120, 320) * E.k, c = pick(NEON); sh.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: R(16, 34), rot: R(TAU), sp: R(-6, 6), c, t: 0 }); beams.push({ x, y, a, c, t: 0 }); } snd.chime(); PGC.tone(R(1200, 1800), 0.4, 'sine', 0.06); };
    return {
      bg: '#060a0d',
      down(p) { go(p.x, p.y); p.acc = 0; },
      move(p) { p.acc += Math.hypot(p.dx, p.dy); if (p.acc > 130) { p.acc = 0; go(p.x, p.y); } },
      step(dt) { for (let i = sh.length - 1; i >= 0; i--) { const s = sh[i]; s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= Math.pow(0.4, dt); s.vy *= Math.pow(0.4, dt); s.rot += s.sp * dt; if (s.t > 4) sh.splice(i, 1); } for (let i = beams.length - 1; i >= 0; i--) if ((beams[i].t += dt) > 1.2) beams.splice(i, 1); },
      draw(c) {
        c.globalCompositeOperation = 'lighter';
        for (const b of beams) { const a = 1 - b.t / 1.2; const g = c.createLinearGradient(b.x, b.y, b.x + Math.cos(b.a) * 600, b.y + Math.sin(b.a) * 600); g.addColorStop(0, b.c); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = a * 0.5; c.strokeStyle = g; c.lineWidth = 10 * a + 2; c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x + Math.cos(b.a) * 600, b.y + Math.sin(b.a) * 600); c.stroke(); }
        c.globalCompositeOperation = 'source-over';
        for (const s of sh) { c.globalAlpha = Math.min(1, 4 - s.t); c.save(); c.translate(s.x, s.y); c.rotate(s.rot); c.fillStyle = s.c; c.beginPath(); c.moveTo(0, -s.r); c.lineTo(s.r * 0.87, s.r * 0.5); c.lineTo(-s.r * 0.87, s.r * 0.5); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-s.r * 0.4, s.r * 0.1); c.lineTo(0, -s.r * 0.6); c.stroke(); c.restore(); }
        c.globalAlpha = 1;
      } };
  } });

// ---------- Rainbow ----------
add({ id: 'rainbow', name: 'Rainbow', page: 2,
  icon: `<rect width="100" height="100" fill="#c34bff"/>${['#d946ef','#3b82f6','#22d3ee','#5df24a','#d6f03c','#ffd31f','#ff8a1f','#ff3b4f'].map((c,i)=>`<circle cx="50" cy="50" r="${48-i*5}" fill="${c}"/>`).join('')}<circle cx="50" cy="50" r="7" fill="#fff"/>`,
  make(E) {
    const rs = [];
    const C = ['#ff3b4f', '#ff8a1f', '#ffd31f', '#d6f03c', '#5df24a', '#22d3ee', '#3b82f6', '#a855f7', '#d946ef'];
    const go = (x, y, big) => { rs.push({ x, y, t: 0, big }); if (rs.length > 30) rs.shift(); };
    return {
      bg: '#07050d',
      down(p) { go(p.x, p.y, 1); C.slice(0, 5).forEach((_, i) => setTimeout(() => snd.note(4 + i, 'sine', 0.4), i * 60)); p.acc = 0; },
      move(p) { p.acc += Math.hypot(p.dx, p.dy); if (p.acc > 70) { p.acc = 0; go(p.x, p.y, 0.5); } },
      step(dt) { for (let i = rs.length - 1; i >= 0; i--) if ((rs[i].t += dt * E.k) > 3) rs.splice(i, 1); },
      draw(c) {
        for (const r of rs) { const a = Math.min(1, (3 - r.t) / 1.5), base = r.t * 160 * r.big; c.globalAlpha = a; for (let i = C.length - 1; i >= 0; i--) { const rr = base - i * 14 * r.big; if (rr <= 0) continue; ring(c, r.x, r.y, rr, C[i], 12 * r.big); } disc(c, r.x, r.y, 8 * r.big * Math.min(1, r.t * 5), '#fff'); }
        c.globalAlpha = 1;
      } };
  } });

// ---------- Balloons ----------
add({ id: 'balloons', name: 'Balloons', page: 2,
  icon: `<rect width="100" height="100" fill="#251a33"/><ellipse cx="36" cy="46" rx="22" ry="26" fill="#ff4f7a"/><path d="M36 72 q-4 10 4 20" stroke="#ff4f7a" stroke-width="2" fill="none"/><circle cx="28" cy="36" r="5" fill="#ffc0d0"/><ellipse cx="74" cy="52" rx="18" ry="21" fill="#3b8cff"/><path d="M74 73 q4 10-2 20" stroke="#3b8cff" stroke-width="2" fill="none"/><circle cx="68" cy="44" r="4" fill="#cfe6ff"/>`,
  make(E) {
    const bs = [], bits = new Parts();
    const mk = (x, y) => { bs.push({ x, y, vy: -R(40, 90), ph: R(TAU), r: R(30, 46), c: pick(NEON), t: 0 }); if (bs.length > 30) bs.shift(); };
    for (let i = 0; i < 5; i++) mk(R(40, E.W - 40), R(E.H * 0.3, E.H));
    return {
      bg: '#0a0c22',
      down(p) {
        for (let i = bs.length - 1; i >= 0; i--) { const b = bs[i]; if (Math.hypot(b.x - p.x, (b.y - p.y) * 0.85) < b.r + 10) { for (let k = 0; k < 18; k++) { const a = R(TAU), v = R(100, 320); bits.add({ x: b.x, y: b.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 500, drag: 1, max: 1, r: R(4, 8), c: b.c, rot: R(TAU), spin: R(-10, 10) }); } bs.splice(i, 1); PGC.tone(160, 0.12, 'square', 0.12, 0.3); snd.pop(); return; } }
        mk(p.x, p.y); snd.boing();
      },
      step(dt) { bits.step(dt); for (let i = bs.length - 1; i >= 0; i--) { const b = bs[i]; b.t += dt; b.ph += dt * 1.5; b.y += b.vy * dt * E.k; b.x += Math.sin(b.ph) * 14 * dt; if (b.y < -b.r * 3) bs.splice(i, 1); } if (Math.random() < dt * 0.7 * E.k) mk(R(40, E.W - 40), E.H + 60); },
      draw(c) {
        for (const b of bs) {
          const s = Math.min(1, b.t * 4), r = b.r * s;
          c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(b.x, b.y + r * 1.15); c.quadraticCurveTo(b.x + Math.sin(b.ph) * 14, b.y + r * 2, b.x, b.y + r * 2.8); c.stroke();
          c.fillStyle = b.c; c.beginPath(); c.ellipse(b.x, b.y, r * 0.88, r * 1.05, 0, 0, TAU); c.fill();
          c.beginPath(); c.moveTo(b.x - 6, b.y + r * 1.12); c.lineTo(b.x + 6, b.y + r * 1.12); c.lineTo(b.x, b.y + r * 1.0); c.fill();
          c.globalAlpha = 0.45; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(b.x - r * 0.35, b.y - r * 0.4, r * 0.16, r * 0.28, -0.4, 0, TAU); c.fill(); c.globalAlpha = 1;
        }
        for (const p of bits.a) { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.globalAlpha = p.life; c.fillStyle = p.c; c.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); c.restore(); }
      } };
  } });

// ---------- Meteors ----------
add({ id: 'meteors', name: 'Meteors', page: 2,
  icon: `<rect width="100" height="100" fill="#141a2e"/>${[[20,20,8],[84,14,3],[60,30,3]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r/2}" fill="#fff"/>`).join('')}<path d="M86 18 L46 58" stroke="#ff8a1f" stroke-width="10" stroke-linecap="round" opacity=".5"/><path d="M80 24 L46 58" stroke="#ffd31f" stroke-width="5" stroke-linecap="round"/><circle cx="44" cy="60" r="9" fill="#fff"/><path d="M60 50 L28 82" stroke="#ff4f7a" stroke-width="4" stroke-linecap="round" opacity=".7"/><circle cx="26" cy="84" r="5" fill="#ffe0e8"/>`,
  make(E) {
    const ms = [], sp = new Parts(), sky = [];
    for (let i = 0; i < 110; i++) sky.push({ x: R(E.W), y: R(E.H), r: R(0.4, 1.5), p: R(TAU) });
    let t = 0;
    const go = (x, y, n) => { for (let i = 0; i < n; i++) { const a = Math.PI * 0.72 + R(-0.15, 0.15), v = R(350, 650) * E.k; ms.push({ x: x + R(-30, 30), y: y + R(-30, 30), vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: pick(['#ffd31f', '#ff8a1f', '#ff4f7a', '#22d3ee', '#ffffff']), r: R(4, 8), trail: [], t: 0 }); } snd.whoosh(); };
    return {
      bg: '#040614',
      down(p) { go(p.x, p.y, 4); },
      move(p) { if (Math.random() < 0.15) go(p.x, p.y, 1); },
      step(dt) {
        t += dt; sp.step(dt);
        for (let i = ms.length - 1; i >= 0; i--) { const m = ms[i]; m.t += dt; m.x += m.vx * dt; m.y += m.vy * dt; m.trail.push({ x: m.x, y: m.y }); if (m.trail.length > 18) m.trail.shift();
          if (m.y > E.H - 10 || m.x < -20 || m.t > 3) { if (m.y > E.H - 10) { for (let k = 0; k < 12; k++) { const a = -Math.PI * R(0.1, 0.9), v = R(80, 260); sp.add({ x: m.x, y: E.H - 10, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 500, max: 0.7, r: R(2, 4), c: m.c }); } snd.thud(); } ms.splice(i, 1); } }
      },
      draw(c) {
        for (const s of sky) { c.globalAlpha = 0.3 + 0.5 * Math.abs(Math.sin(t * 0.8 + s.p)); disc(c, s.x, s.y, s.r, '#fff'); } c.globalAlpha = 1;
        c.lineCap = 'round'; c.globalCompositeOperation = 'lighter';
        for (const m of ms) { for (let i = 1; i < m.trail.length; i++) { const k = i / m.trail.length; c.globalAlpha = k * 0.8; c.strokeStyle = m.c; c.lineWidth = m.r * 2 * k; c.beginPath(); c.moveTo(m.trail[i - 1].x, m.trail[i - 1].y); c.lineTo(m.trail[i].x, m.trail[i].y); c.stroke(); } c.globalAlpha = 1; halo(c, m.x, m.y, m.r * 5, m.c, 0.7); disc(c, m.x, m.y, m.r, '#fff'); }
        for (const p of sp.a) { c.globalAlpha = p.life; disc(c, p.x, p.y, p.r, p.c); }
        c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      } };
  } });

// ---------- Fireworks ----------
add({ id: 'fireworks', name: 'Fireworks', page: 2,
  icon: `<rect width="100" height="100" fill="#141428"/>${Array.from({length:12},(_, i)=>{const a=i*Math.PI/6;return `<line x1="${44+Math.cos(a)*8}" y1="${46+Math.sin(a)*8}" x2="${44+Math.cos(a)*30}" y2="${46+Math.sin(a)*30}" stroke="${['#ff4f7a','#ffd31f','#22d3ee','#5df24a'][i%4]}" stroke-width="4" stroke-linecap="round"/><circle cx="${44+Math.cos(a)*34}" cy="${46+Math.sin(a)*34}" r="3" fill="#fff"/>`}).join('')}<circle cx="44" cy="46" r="5" fill="#fff"/><path d="M80 96 L80 70" stroke="#ffd31f" stroke-width="3" stroke-dasharray="4 4"/>`,
  make(E) {
    const rockets = [], sp = new Parts();
    const boom = (x, y) => { const c1 = pick(NEON), c2 = pick(NEON), n = Math.floor(70 * E.k), type = RI(0, 2); for (let i = 0; i < n; i++) { const a = i * TAU / n, v = type === 1 ? 260 : R(80, 300); sp.add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 140, drag: 1.4, max: R(1.4, 2.2), r: R(2, 3.5), c: i % 2 ? c1 : c2, tw: type === 2 }); } snd.thud(); setTimeout(() => PGC.tone(R(3000, 4000), 0.5, 'sine', 0.04, 0.5), 120); };
    return {
      bg: '#030310',
      down(p) { rockets.push({ x: p.x + R(-40, 40), y: E.H + 10, tx: p.x, ty: p.y, t: 0 }); PGC.tone(500, 0.6, 'sine', 0.06, 3); },
      step(dt) { sp.step(dt); for (let i = rockets.length - 1; i >= 0; i--) { const r = rockets[i]; r.t += dt * 1.6 * E.k; const k = Math.min(1, r.t); r.cx = lerp(r.x, r.tx, k); r.cy = lerp(E.H + 10, r.ty, 1 - (1 - k) * (1 - k)); if (Math.random() < 0.8) sp.add({ x: r.cx, y: r.cy, vx: R(-20, 20), vy: R(20, 60), max: 0.4, r: 2, c: '#ffd9a0' }); if (k >= 1) { boom(r.tx, r.ty); rockets.splice(i, 1); } } },
      draw(c) {
        c.fillStyle = 'rgba(3,3,16,.35)'; c.fillRect(0, 0, E.W, E.H);
        c.globalCompositeOperation = 'lighter';
        for (const r of rockets) if (r.cx !== undefined) { halo(c, r.cx, r.cy, 14, '#ffd31f', 0.9); disc(c, r.cx, r.cy, 3, '#fff'); }
        for (const p of sp.a) { const a = p.tw ? (Math.random() < 0.5 ? p.life : p.life * 0.2) : p.life; c.globalAlpha = a; halo(c, p.x, p.y, p.r * 4, p.c, 0.5); disc(c, p.x, p.y, p.r * 0.7, '#fff'); }
        c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      }, clear: false };
  } });

// ---------- Lightning ----------
add({ id: 'lightning', name: 'Lightning', page: 2,
  icon: `<rect width="100" height="100" fill="#1a1a2e"/><path d="M40 0 L56 30 L44 38 L62 62 L50 70 L68 100" stroke="#a8b8ff" stroke-width="8" fill="none" opacity=".35"/><path d="M40 0 L56 30 L44 38 L62 62 L50 70 L68 100" stroke="#fff" stroke-width="3" fill="none"/><path d="M56 30 L78 40 L84 56 M44 38 L22 50 L16 64" stroke="#cfd8ff" stroke-width="2" fill="none"/><circle cx="62" cy="62" r="12" fill="#8fa0ff" opacity=".4"/>`,
  make(E) {
    const bolts = []; let flash = 0;
    const path = (x1, y1, x2, y2, rough) => { const pts = [{ x: x1, y: y1 }], n = 14; for (let i = 1; i < n; i++) { const k = i / n; pts.push({ x: lerp(x1, x2, k) + R(-rough, rough), y: lerp(y1, y2, k) + R(-rough * 0.3, rough * 0.3) }); } pts.push({ x: x2, y: y2 }); return pts; };
    const strike = (x, y) => { const sx = x + R(-80, 80), main = path(sx, -10, x, y, 40), br = []; for (let i = 0; i < 3; i++) { const s = main[RI(3, 10)]; br.push(path(s.x, s.y, s.x + R(-120, 120), s.y + R(60, 160), 20)); } bolts.push({ main, br, t: 0, c: pick(['#cfd8ff', '#e0c0ff', '#a0f0ff', '#fff6a0']) }); flash = 1; snd.zap(); setTimeout(() => PGC.tone(R(55, 80), 0.6, 'sawtooth', 0.08, 0.6), 80); };
    return {
      bg: '#05050f',
      down(p) { strike(p.x, p.y); p.acc = 0; },
      move(p) { p.acc += Math.hypot(p.dx, p.dy); if (p.acc > 90) { p.acc = 0; strike(p.x, p.y); } },
      step(dt) { flash = Math.max(0, flash - dt * 4); for (let i = bolts.length - 1; i >= 0; i--) if ((bolts[i].t += dt) > 0.6) bolts.splice(i, 1); },
      draw(c) {
        if (flash > 0) { c.fillStyle = `rgba(140,150,255,${flash * 0.25})`; c.fillRect(0, 0, E.W, E.H); }
        c.lineJoin = 'round'; c.lineCap = 'round'; c.globalCompositeOperation = 'lighter';
        const line = (pts, w) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.lineWidth = w; c.stroke(); };
        for (const b of bolts) { const a = 1 - b.t / 0.6, fl = Math.random() < 0.8 ? 1 : 0.4; c.strokeStyle = b.c; c.globalAlpha = a * 0.3 * fl; line(b.main, 18); c.globalAlpha = a * fl; line(b.main, 4); c.strokeStyle = '#fff'; line(b.main, 1.5); c.strokeStyle = b.c; b.br.forEach(br => { c.globalAlpha = a * 0.7; line(br, 2); }); const e = b.main[b.main.length - 1]; halo(c, e.x, e.y, 60, b.c, a); }
        c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      } };
  } });

// ---------- Rafa ----------
add({ id: 'rafa', name: 'Rafa', page: 2,
  icon: `<rect width="100" height="100" fill="#2a2138"/><ellipse cx="50" cy="88" rx="40" ry="5" fill="#00000055"/><path d="M14 52 q-8-10-2-20" stroke="#9a4a1f" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="14" y="48" width="58" height="22" rx="11" fill="#9a4a1f"/><rect x="22" y="62" width="44" height="6" rx="3" fill="#c97a3f"/><g stroke="#7a3412" stroke-width="6" stroke-linecap="round"><line x1="22" y1="66" x2="22" y2="82"/><line x1="32" y1="66" x2="32" y2="82"/><line x1="56" y1="66" x2="56" y2="82"/><line x1="66" y1="66" x2="66" y2="82"/></g><circle cx="74" cy="44" r="12" fill="#9a4a1f"/><ellipse cx="88" cy="48" rx="11" ry="6.5" fill="#9a4a1f"/><circle cx="97" cy="46" r="3.5" fill="#3b1a0b"/><circle cx="77" cy="41" r="3" fill="#3b1a0b"/><ellipse cx="68" cy="52" rx="6" ry="11" fill="#7a3412" transform="rotate(15 68 52)"/><path d="M88 22 c-4-6 4-9 5-3 c1-6 9-3 5 3 l-5 5z" fill="#ff4f7a"/>`,
  make(E) {
    const s = clamp(E.W / 230, 1.3, 2.2);
    const fr = { x: E.W * 0.6, y: E.H * 0.6 }, re = { x: E.W * 0.6 - 70 * s, y: E.H * 0.6 };
    let target = null, ball = null, ph = 0, wag = 0, bob = 0, jumpV = 0, blink = 0, idle = 0, tongue = 0, earUp = 0;
    const hearts = new Parts(), dust = new Parts();
    const lo = () => E.H * 0.3, hi = () => E.H * 0.82;
    const happy = (n = 6) => { for (let i = 0; i < n; i++) hearts.add({ x: fr.x + R(-20, 40), y: fr.y - 50 * s, vx: R(-40, 40), vy: -R(60, 140), max: 1.6, r: R(9, 15), c: pick(['#ff4f7a', '#ff8ab0', '#ffd31f']) }); wag = 1.8; tongue = 1.5; };
    const bark = () => { snd.woof(); bob = 0; jumpV = -420; earUp = 0.8; happy(5); };
    const headPos = () => { const dir = fr.x >= re.x ? 1 : -1; return { x: fr.x + dir * 22 * s, y: fr.y - 20 * s }; };
    return {
      bg: '#1a1426',
      down(p) {
        const h = headPos();
        if (Math.hypot(p.x - h.x, p.y - h.y) < 55 * s || Math.hypot(p.x - (fr.x + re.x) / 2, p.y - fr.y) < 40 * s) { bark(); p.pet = true; return; }
        ball = { x: p.x, y: clamp(p.y, lo(), hi()), t: 0, bounce: 1 }; target = ball; snd.boing();
      },
      move(p) { if (p.pet) { if (Math.hypot(p.dx, p.dy) > 4) { wag = 1.2; tongue = 1; if (Math.random() < 0.05) happy(1); } return; } if (p.moved > 20) { ball = null; target = { x: p.x, y: clamp(p.y, lo(), hi()) }; } },
      up(p) { if (!p.pet && !ball) target = null; },
      step(dt) {
        ph += dt; wag = Math.max(0, wag - dt); tongue = Math.max(0, tongue - dt); earUp = Math.max(0, earUp - dt * 2); hearts.step(dt); dust.step(dt);
        jumpV += 1400 * dt; bob = Math.min(0, bob + jumpV * dt); if (bob === 0) jumpV = 0;
        blink -= dt; if (blink < -3.5) blink = 0.15;
        if (ball) { ball.t += dt; ball.bounce = Math.max(0, ball.bounce - dt * 1.5); }
        let moving = 0;
        if (!target) { idle += dt; if (idle > 6) { idle = 0; target = { x: R(80, E.W - 80), y: R(lo(), hi()), wander: true }; } }
        if (target) {
          const dx = target.x - fr.x, dy = target.y - fr.y, d = Math.hypot(dx, dy), sp = (target.wander ? 120 : 520) * E.k;
          if (d > 6) { const st = Math.min(d, sp * dt); fr.x += dx / d * st; fr.y += dy / d * st; moving = 1; if (Math.random() < 0.3) dust.add({ x: re.x, y: re.y + 34 * s, vx: R(-20, 20), vy: -R(5, 20), max: 0.5, r: R(3, 6) }); }
          else if (target === ball) { ball = null; target = null; snd.woof(); happy(8); }
          else if (target.wander) target = null;
        }
        // the rear end lags behind, so a fast Rafa stretches into a very long sausage
        const dir = fr.x >= re.x ? 1 : -1, rest = 70 * s, rx = fr.x - dir * rest, ry = fr.y;
        const lag = moving ? 2.2 : 6; re.x = lerp(re.x, rx, Math.min(1, dt * lag)); re.y = lerp(re.y, ry, Math.min(1, dt * lag * 1.5));
        const L = Math.hypot(fr.x - re.x, fr.y - re.y), max = rest * 4.2; if (L > max) { re.x = fr.x - (fr.x - re.x) / L * max; re.y = fr.y - (fr.y - re.y) / L * max; }
        if (Math.abs(fr.x - re.x) < 25 * s) re.x = fr.x - (fr.x - re.x >= 0 ? -1 : 1) * 25 * s;
        this.mv = moving;
      },
      draw(c) {
        const g = c.createLinearGradient(0, 0, 0, E.H); g.addColorStop(0, '#1a1426'); g.addColorStop(0.35, '#241b36'); g.addColorStop(1, '#3a2a4a'); c.fillStyle = g; c.fillRect(0, 0, E.W, E.H);
        for (let i = 0; i < 6; i++) { c.globalAlpha = 0.06; disc(c, (i + 0.5) * E.W / 6, E.H * 0.9, 60, '#fff'); } c.globalAlpha = 1;
        for (const d of dust.a) { c.globalAlpha = d.life * 0.4; disc(c, d.x, d.y, d.r, '#d8c8e8'); } c.globalAlpha = 1;
        if (ball) { const by = -Math.abs(Math.sin(ball.t * 9)) * 40 * ball.bounce; c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(ball.x, ball.y + 18, 14, 4, 0, 0, TAU); c.fill(); disc(c, ball.x, ball.y + by, 15, '#ff4f7a'); c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(ball.x, ball.y + by, 15, 0.6, 2.4); c.stroke(); }
        c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse((fr.x + re.x) / 2, (fr.y + re.y) / 2 + 36 * s, Math.abs(fr.x - re.x) / 2 + 40 * s, 7 * s, 0, 0, TAU); c.fill();
        c.save(); c.translate(0, bob);
        rafa(c, re.x, re.y, fr.x, fr.y, { s, phase: ph, moving: this.mv || 0, wag: wag > 0, blink: blink > 0, tongue: tongue > 0 || this.mv, earUp, bob: 0 });
        c.restore();
        for (const h of hearts.a) { c.globalAlpha = Math.min(1, h.life * 2); heart(c, h.x, h.y, h.r * (1.2 - h.life * 0.2)); c.fillStyle = h.c; c.fill(); } c.globalAlpha = 1;
      } };
  } });
}
