// Page 2 games: Pinwheels to Pendulum.
{
const { TAU, R, RI, pick, clamp, lerp, NEON, hsl, halo, disc, ring, rrect, star, heart, Parts, snd, add } = PGC;

// ---------- Pinwheels ----------
add({ id: 'pinwheels', name: 'Pinwheels', page: 1,
  icon: `<rect width="100" height="100" fill="#2b2033"/><g transform="translate(50 50) rotate(-20)"><path d="M0 0 C-10 -30 20 -40 22 -20 Z" fill="#5df27a"/><path d="M0 0 C30 -10 40 20 20 22 Z" fill="#ff4f7a"/><path d="M0 0 C10 30 -20 40 -22 20 Z" fill="#5df27a"/><path d="M0 0 C-30 10 -40 -20 -20 -22 Z" fill="#ff4f7a"/><circle r="6" fill="#fff"/></g>`,
  make(E) {
    const pw = []; let lastW = 0;
    const addPw = (x, y) => { pw.push({ x, y, r: R(36, 62), a: R(TAU), v: 6, c1: pick(NEON), c2: pick(NEON) }); if (pw.length > 12) pw.shift(); };
    addPw(E.W / 2, E.H / 2);
    return {
      bg: '#0c0812',
      down(p) { let hit = false; for (const q of pw) if (Math.hypot(q.x - p.x, q.y - p.y) < q.r) { q.v += 14; hit = true; } if (!hit) addPw(p.x, p.y); snd.whoosh(); },
      move(p) { const sp = Math.hypot(p.vx, p.vy); for (const q of pw) { const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < q.r * 1.8) q.v = Math.min(40, q.v + sp * 0.0025 * (p.vx * (p.y < q.y ? 1 : -1) > 0 ? 1 : -1) * 6 + sp * 0.002); } if (sp > 600 && performance.now() - lastW > 250) { lastW = performance.now(); snd.whoosh(); } },
      step(dt) { for (const q of pw) { q.a += q.v * dt * E.k; q.v *= Math.pow(0.55, dt); } },
      draw(c) {
        for (const q of pw) {
          c.strokeStyle = '#ffffff44'; c.lineWidth = 4; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x, q.y + q.r * 2.2); c.stroke();
          c.save(); c.translate(q.x, q.y); c.rotate(q.a); const r = q.r;
          for (let i = 0; i < 4; i++) { c.rotate(TAU / 4); c.fillStyle = i % 2 ? q.c1 : q.c2; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-r * 0.45, -r * 1.2, r * 0.9, -r * 1.5, r * 0.95, -r * 0.8); c.closePath(); c.fill(); }
          c.restore(); disc(c, q.x, q.y, r * 0.13, '#fff');
        }
      } };
  } });

// ---------- Bloom ----------
add({ id: 'bloom', name: 'Bloom', page: 1,
  icon: `<rect width="100" height="100" fill="#123a22"/><circle cx="50" cy="50" r="44" fill="#1f6a3a"/><circle cx="50" cy="50" r="40" fill="none" stroke="#3fc46a" stroke-width="3"/><circle cx="50" cy="50" r="28" fill="#2f9a50" stroke="#55e07e" stroke-width="3"/><circle cx="50" cy="50" r="14" fill="#5df27a"/>`,
  make(E) {
    const bl = [];
    const go = (x, y, s) => { bl.push({ x, y, r: 0, max: R(60, 150) * s, t: 0, c: pick(NEON) }); if (bl.length > 60) bl.shift(); };
    return {
      bg: '#03070a',
      down(p) { go(p.x, p.y, 1); snd.note(RI(2, 9), 'sine', 1.2); p.acc = 0; },
      move(p) { p.acc += Math.hypot(p.dx, p.dy); if (p.acc > 40) { p.acc = 0; go(p.x, p.y, 0.45); } },
      step(dt) { for (let i = bl.length - 1; i >= 0; i--) { const b = bl[i]; b.t += dt * E.k; b.r = b.max * (1 - Math.exp(-b.t * 2.2)); if (b.t > 3) bl.splice(i, 1); } },
      draw(c) {
        c.globalCompositeOperation = 'lighter';
        for (const b of bl) { const a = Math.max(0, 1 - b.t / 3); halo(c, b.x, b.y, b.r * 1.6, b.c, a * 0.8); c.globalAlpha = a; ring(c, b.x, b.y, b.r, b.c, 2.5); c.globalAlpha = a * 0.5; ring(c, b.x, b.y, b.r * 0.6, b.c, 2); }
        c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      } };
  } });

// ---------- Ink ----------
add({ id: 'ink', name: 'Ink', page: 1,
  icon: `<rect width="100" height="100" fill="#2c1828"/><circle cx="54" cy="46" r="26" fill="#ff4f7a"/><path d="M30 76 Q46 40 80 26" stroke="#ffd31f" stroke-width="3" fill="none"/><path d="M40 20 Q56 50 46 80" stroke="#a855f7" stroke-width="3" fill="none"/><circle cx="22" cy="28" r="7" fill="#ff3b4f"/><circle cx="82" cy="36" r="9" fill="#9af03c"/><circle cx="26" cy="80" r="7" fill="#ffb020"/><circle cx="76" cy="76" r="6" fill="#ff4f8b"/><circle cx="58" cy="92" r="7" fill="#22d3ee"/>`,
  make(E) {
    const drops = [];
    const drop = (x, y, h, big) => { drops.push({ x, y, r: 2, max: big ? R(50, 90) : R(16, 34), h: h + R(-20, 20), t: 0 }); if (drops.length > 400) drops.shift(); };
    let hue = R(360);
    return {
      bg: '#f4efe6',
      down(p) { hue = (hue + R(60, 160)) % 360; p.h = hue; drop(p.x, p.y, hue, true); snd.note(RI(2, 8), 'sine', 0.8); p.acc = 0; },
      move(p) { p.acc += Math.hypot(p.dx, p.dy); if (p.acc > 12) { p.acc = 0; p.h = (p.h + 2) % 360; drop(p.x + R(-4, 4), p.y + R(-4, 4), p.h, false); } },
      step(dt) { for (const d of drops) { d.t += dt; d.r += (d.max - d.r) * dt * 0.9 * E.k; } },
      draw(c) {
        c.globalCompositeOperation = 'multiply';
        for (const d of drops) { const g = c.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r); g.addColorStop(0, hsl(d.h, 85, 55, 0.5)); g.addColorStop(0.7, hsl(d.h, 85, 60, 0.3)); g.addColorStop(1, hsl(d.h, 85, 70, 0)); c.fillStyle = g; c.beginPath(); c.arc(d.x, d.y, d.r, 0, TAU); c.fill(); }
        c.globalCompositeOperation = 'source-over';
      } };
  } });

// ---------- Clouds ----------
add({ id: 'clouds', name: 'Clouds', page: 1,
  icon: `<rect width="100" height="100" fill="#cfd8e6"/><circle cx="30" cy="34" r="20" fill="#fff"/><circle cx="56" cy="28" r="24" fill="#fff"/><circle cx="76" cy="40" r="18" fill="#f2f5fa"/><rect x="10" y="38" width="84" height="22" rx="11" fill="#fff"/><circle cx="66" cy="72" r="16" fill="#e8ecf4"/><circle cx="86" cy="76" r="12" fill="#dfe5ef"/><rect x="50" y="76" width="50" height="14" rx="7" fill="#eef1f6"/><path d="M80 90 l10 8" stroke="#22d3ee" stroke-width="4"/>`,
  make(E) {
    const cl = [], rain = new Parts(), bows = [];
    const mk = (x, y) => { const s = R(0.7, 1.3); cl.push({ x, y, s, vx: R(8, 22) * (Math.random() < 0.5 ? -1 : 1), puffs: Array.from({ length: 5 }, (_, i) => ({ dx: (i - 2) * 26 * s, dy: R(-14, 4) * s, r: R(24, 36) * s })), rain: 0, bob: 0, born: 0 }); if (cl.length > 8) cl.shift(); };
    for (let i = 0; i < 4; i++) mk(R(E.W), R(E.H * 0.1, E.H * 0.6));
    return {
      bg: '#16305a',
      down(p) {
        for (const q of cl) if (Math.abs(p.x - q.x) < 80 * q.s && Math.abs(p.y - q.y) < 45 * q.s) { q.rain = 2.5; q.bob = 1; snd.note(RI(6, 12), 'sine', 0.5); if (Math.random() < 0.5) bows.push({ x: q.x, y: q.y + 40, t: 0 }); return; }
        mk(p.x, p.y); snd.whoosh();
      },
      step(dt) {
        rain.step(dt);
        for (const q of cl) { q.born = Math.min(1, q.born + dt * 2); q.x += q.vx * dt * E.k; if (q.x < -120) q.x = E.W + 120; if (q.x > E.W + 120) q.x = -120; q.bob = Math.max(0, q.bob - dt * 2); if (q.rain > 0) { q.rain -= dt; for (let i = 0; i < 3; i++) rain.add({ x: q.x + R(-60, 60) * q.s, y: q.y + 20, vy: R(380, 520), vx: 0, max: 2, r: 2, c: '#9fd4ff' }); } }
        for (let i = bows.length - 1; i >= 0; i--) if ((bows[i].t += dt) > 3) bows.splice(i, 1);
      },
      draw(c) {
        const g = c.createLinearGradient(0, 0, 0, E.H); g.addColorStop(0, '#0f2448'); g.addColorStop(1, '#2d5a94'); c.fillStyle = g; c.fillRect(0, 0, E.W, E.H);
        for (const b of bows) { const a = Math.sin(Math.min(1, b.t / 3) * Math.PI); ['#ff3b4f', '#ff8a1f', '#ffd31f', '#5df24a', '#3b82f6', '#a855f7'].forEach((col, i) => { c.globalAlpha = a * 0.8; c.strokeStyle = col; c.lineWidth = 7; c.beginPath(); c.arc(b.x, b.y + 120, 140 - i * 7, Math.PI, TAU); c.stroke(); }); }
        c.globalAlpha = 1;
        c.strokeStyle = '#9fd4ff'; c.lineWidth = 2; for (const r of rain.a) { if (r.y > E.H) continue; c.beginPath(); c.moveTo(r.x, r.y); c.lineTo(r.x, r.y + 10); c.stroke(); }
        for (const q of cl) { const by = Math.sin(q.bob * 10) * 6 * q.bob; c.globalAlpha = q.born; c.fillStyle = q.rain > 0 ? '#c9d3e2' : '#fff'; for (const p of q.puffs) disc(c, q.x + p.dx, q.y + p.dy + by, p.r, c.fillStyle); rrect(c, q.x - 70 * q.s, q.y + by - 4, 140 * q.s, 34 * q.s, 17 * q.s); c.fill(); c.globalAlpha = 1; }
      } };
  } });

// ---------- Spinning Cubes ----------
add({ id: 'cubes', name: 'Spinning Cubes', page: 1,
  icon: `<rect width="100" height="100" fill="#272233"/>${[['#ff4f8b',22,20,-15],['#ffd31f',50,18,0],['#5df24a',78,22,15],['#3b82f6',22,48,10],['#c34bff',50,48,-10],['#ff8a1f',78,50,20],['#9af03c',22,78,-8],['#22d3ee',50,80,12],['#ff3b4f',78,80,0]].map(([c,x,y,r])=>`<rect x="${x-10}" y="${y-10}" width="20" height="20" rx="5" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`).join('')}`,
  make(E) {
    const cs = [];
    const go = (x, y, n) => { for (let i = 0; i < n; i++) { const a = R(TAU), v = R(40, 220) * E.k; cs.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: R(18, 40), rx: R(TAU), ry: R(TAU), sx: R(-5, 5), sy: R(-5, 5), c: pick(NEON), t: 0 }); } if (cs.length > 160) cs.splice(0, cs.length - 160); };
    return {
      bg: '#0b0912',
      down(p) { go(p.x, p.y, 8); snd.note(RI(5, 12), 'square', 0.15); },
      move(p) { if (Math.random() < 0.4) go(p.x, p.y, 1); },
      step(dt) { for (let i = cs.length - 1; i >= 0; i--) { const q = cs[i]; q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 0.98; q.vy *= 0.98; q.rx += q.sx * dt; q.ry += q.sy * dt; if (q.t > 6) cs.splice(i, 1); } },
      draw(c) { for (const q of cs) { const a = Math.min(1, q.t * 4, 6 - q.t); c.save(); c.translate(q.x, q.y); c.rotate(q.rx); c.scale(Math.cos(q.ry), 1); const sh = 0.75 + 0.25 * Math.abs(Math.cos(q.ry)); c.globalAlpha = a; c.fillStyle = q.c; c.filter = 'none'; rrect(c, -q.s / 2, -q.s / 2, q.s, q.s, q.s * 0.22); c.fill(); c.fillStyle = `rgba(0,0,0,${1 - sh})`; c.fill(); c.fillStyle = 'rgba(255,255,255,.3)'; rrect(c, -q.s / 2 + 4, -q.s / 2 + 4, q.s - 8, q.s * 0.25, 4); c.fill(); c.restore(); } c.globalAlpha = 1; }
    };
  } });

// ---------- Fireflies ----------
add({ id: 'fireflies', name: 'Fireflies', page: 1,
  icon: `<rect width="100" height="100" fill="#28281c"/>${[[50,50,'#5df24a',14],[18,24,'#ffd31f',8],[52,10,'#5df24a',6],[84,30,'#22d3ee',7],[30,80,'#ff4f8b',8],[50,94,'#ff8a1f',6],[82,82,'#a855f7',8]].map(([x,y,c,r])=>`<circle cx="${x}" cy="${y}" r="${r*2.2}" fill="${c}" opacity=".25"/><circle cx="${x}" cy="${y}" r="${r*.6}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${r*.3}" fill="#fff"/>`).join('')}`,
  make(E) {
    const ff = [], touch = new Set(); let t = 0;
    for (let i = 0; i < 70; i++) ff.push({ x: R(E.W), y: R(E.H), vx: 0, vy: 0, a: R(TAU), ph: R(TAU), c: pick(['#c8ff5a', '#ffe16b', '#5df24a', '#22d3ee', '#ff4fd8']), sp: R(0.6, 1.3) });
    return {
      bg: '#050806',
      down(p) { touch.add(p); snd.note(RI(8, 15), 'sine', 0.6); }, up(p) { touch.delete(p); },
      step(dt) {
        t += dt;
        for (const f of ff) {
          f.a += R(-2, 2) * dt; f.ph += dt * 3 * f.sp;
          let ax = Math.cos(f.a) * 30, ay = Math.sin(f.a) * 30;
          for (const p of touch) { const dx = p.x - f.x, dy = p.y - f.y, d = Math.hypot(dx, dy) || 1; ax += dx / d * 260 + (-dy / d) * 120; ay += dy / d * 260 + (dx / d) * 120; }
          f.vx = (f.vx + ax * dt) * 0.97; f.vy = (f.vy + ay * dt) * 0.97;
          f.x += f.vx * dt * E.k; f.y += f.vy * dt * E.k;
          if (f.x < -20) f.x = E.W + 20; if (f.x > E.W + 20) f.x = -20; if (f.y < -20) f.y = E.H + 20; if (f.y > E.H + 20) f.y = -20;
        }
      },
      draw(c) { c.globalCompositeOperation = 'lighter'; for (const f of ff) { const b = 0.35 + 0.65 * Math.max(0, Math.sin(f.ph)); halo(c, f.x, f.y, 26, f.c, b * 0.7); disc(c, f.x, f.y, 2.5, '#fff'); } c.globalCompositeOperation = 'source-over'; }
    };
  } });

// ---------- Water ----------
add({ id: 'water', name: 'Water', page: 1,
  icon: `<rect width="100" height="100" fill="#1c2c48"/><path d="M0 52 q25-14 50 0 t50 0 V100 H0Z" fill="#245a92"/><path d="M0 52 q25-14 50 0 t50 0" stroke="#3b9cff" stroke-width="7" fill="none"/><circle cx="40" cy="26" r="10" fill="#3bc8ff"/><circle cx="76" cy="18" r="6" fill="#3bc8ff"/>`,
  make(E) {
    let N, h, v; const drops = new Parts(); let t = 0;
    function build() { N = 80; h = new Float32Array(N); v = new Float32Array(N); }
    build();
    const lvl = () => E.H * 0.45;
    const poke = (x, f) => { const i = clamp(Math.round(x / E.W * (N - 1)), 1, N - 2); v[i] += f; v[i - 1] += f * 0.5; v[i + 1] += f * 0.5; };
    return {
      bg: '#0a1628', resize: build,
      down(p) { poke(p.x, p.y > lvl() ? 600 : 400); for (let i = 0; i < 14; i++) drops.add({ x: p.x + R(-20, 20), y: lvl(), vx: R(-120, 120), vy: -R(200, 480), g: 900, max: 1.2, r: R(3, 7), c: '#7fd0ff' }); snd.pop(); },
      move(p) { if (Math.abs(p.y - lvl()) < 160) poke(p.x, p.vy * 0.15 + Math.abs(p.vx) * 0.05); },
      step(dt) {
        t += dt; drops.step(dt);
        const sub = 4, d = Math.min(dt, 1 / 30) / sub;
        for (let s = 0; s < sub; s++) { for (let i = 0; i < N; i++) { const l = h[i - 1] ?? h[i], r = h[i + 1] ?? h[i]; v[i] += ((l + r) / 2 - h[i]) * 1800 * d - h[i] * 30 * d; v[i] *= 0.995; } for (let i = 0; i < N; i++) h[i] = clamp(h[i] + v[i] * d, -160, 160); }
      },
      draw(c) {
        const L = lvl(), g = c.createLinearGradient(0, L - 60, 0, E.H); g.addColorStop(0, '#2f8cff'); g.addColorStop(1, '#0b2a5a');
        c.fillStyle = g; c.beginPath(); c.moveTo(0, E.H);
        for (let i = 0; i < N; i++) c.lineTo(i / (N - 1) * E.W, L + h[i] + Math.sin(i * 0.3 + t * 2) * 3);
        c.lineTo(E.W, E.H); c.fill();
        c.strokeStyle = '#8fdcff'; c.lineWidth = 4; c.beginPath(); for (let i = 0; i < N; i++) c.lineTo(i / (N - 1) * E.W, L + h[i] + Math.sin(i * 0.3 + t * 2) * 3); c.stroke();
        for (const p of drops.a) { c.globalAlpha = Math.min(1, p.life * 2); disc(c, p.x, p.y, p.r, p.c); } c.globalAlpha = 1;
      } };
  } });

// ---------- Orbitals ----------
add({ id: 'orbitals', name: 'Orbitals', page: 1,
  icon: `<rect width="100" height="100" fill="#272233"/><ellipse cx="50" cy="52" rx="40" ry="18" fill="none" stroke="#d45a7a" stroke-width="3" transform="rotate(20 50 52)"/><ellipse cx="50" cy="52" rx="40" ry="16" fill="none" stroke="#c8a83a" stroke-width="3" transform="rotate(-25 50 52)"/><ellipse cx="50" cy="52" rx="38" ry="14" fill="none" stroke="#3a9ac8" stroke-width="3" transform="rotate(70 50 52)"/><circle cx="50" cy="52" r="8" fill="#fff"/><circle cx="66" cy="34" r="7" fill="#ffd31f"/><circle cx="78" cy="38" r="6" fill="#4fd1ff"/><circle cx="20" cy="66" r="6" fill="#ff4f8b"/>`,
  make(E) {
    const at = [];
    const mk = (x, y) => { at.push({ x, y, t: 0, s: R(0.7, 1.2), orb: Array.from({ length: 3 }, (_, i) => ({ tilt: R(TAU), a: R(TAU), sp: R(2, 4) * (Math.random() < 0.5 ? -1 : 1), c: NEON[(i * 3 + RI(0, 7)) % 8] })) }); if (at.length > 8) at.shift(); };
    mk(E.W / 2, E.H / 2);
    return {
      bg: '#08060f',
      down(p) { for (const a of at) if (Math.hypot(a.x - p.x, a.y - p.y) < 40) { a.orb.forEach(o => o.sp *= 1.8); snd.zap(); return; } mk(p.x, p.y); snd.chime(); },
      move(p) { for (const a of at) if (Math.hypot(a.x - p.x, a.y - p.y) < 60) { a.x = p.x; a.y = p.y; } },
      step(dt) { for (const a of at) { a.t += dt; for (const o of a.orb) { o.a += o.sp * dt * E.k; o.sp = lerp(o.sp, Math.sign(o.sp) * 3, dt * 0.5); } } },
      draw(c) {
        for (const a of at) {
          const sc = Math.min(1, a.t * 3) * a.s, rx = 90 * sc, ry = 32 * sc;
          for (const o of a.orb) {
            c.save(); c.translate(a.x, a.y); c.rotate(o.tilt);
            c.globalAlpha = 0.45; c.strokeStyle = o.c; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); c.stroke(); c.globalAlpha = 1;
            const ex = Math.cos(o.a) * rx, ey = Math.sin(o.a) * ry; halo(c, ex, ey, 26, o.c, 0.8); disc(c, ex, ey, 8, o.c); disc(c, ex - 2, ey - 2, 3, '#fff');
            c.restore();
          }
          halo(c, a.x, a.y, 40 * sc, '#ffffff', 0.4); disc(c, a.x, a.y, 12 * sc, '#fff');
        }
      } };
  } });

// ---------- Ball ----------
add({ id: 'ball', name: 'Ball', page: 1,
  icon: `<rect width="100" height="100" fill="#14305a"/><circle cx="50" cy="50" r="34" fill="#3b8cff"/><circle cx="50" cy="50" r="34" fill="none" stroke="#2a6fd6" stroke-width="3"/><circle cx="38" cy="38" r="7" fill="#cfe6ff"/>`,
  make(E) {
    const b = { x: E.W / 2, y: E.H / 2, vx: 200, vy: -100, r: Math.min(E.W * 0.17, 80), sq: 0, sa: 0 }; let grab = null, hue = 215;
    const hit = (ang) => { b.sq = 1; b.sa = ang; snd.boing(); snd.note(RI(4, 12), 'sine', 0.3); };
    return {
      bg: '#071328',
      down(p) { if (Math.hypot(p.x - b.x, p.y - b.y) < b.r + 20) grab = p; else { const dx = b.x - p.x, dy = b.y - p.y, d = Math.hypot(dx, dy) || 1; b.vx += dx / d * 700; b.vy += dy / d * 700; hue = (hue + 50) % 360; } },
      move(p) { if (grab === p) { b.x = p.x; b.y = p.y; } },
      up(p) { if (grab === p) { grab = null; b.vx = clamp(p.vx, -1800, 1800); b.vy = clamp(p.vy, -1800, 1800); } },
      step(dt) {
        b.sq = Math.max(0, b.sq - dt * 4); if (grab) return;
        b.vy += 500 * dt * E.k; b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= 0.999;
        if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * 0.85; if (b.vx > 60) hit(0); }
        if (b.x > E.W - b.r) { b.x = E.W - b.r; b.vx = -Math.abs(b.vx) * 0.85; if (-b.vx > 60) hit(0); }
        if (b.y < b.r) { b.y = b.r; b.vy = Math.abs(b.vy) * 0.85; if (b.vy > 60) hit(Math.PI / 2); }
        if (b.y > E.H - b.r) { b.y = E.H - b.r; const f = Math.abs(b.vy); b.vy = -f * 0.78; b.vx *= 0.97; if (f > 140) hit(Math.PI / 2); }
      },
      draw(c) {
        c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(b.x, E.H - 6, b.r * (0.5 + 0.5 * b.y / E.H), 8, 0, 0, TAU); c.fill();
        const s = Math.sin(b.sq * Math.PI) * 0.22;
        c.save(); c.translate(b.x, b.y); c.rotate(b.sa); c.scale(1 - s, 1 + s); c.rotate(-b.sa);
        const g = c.createRadialGradient(-b.r * 0.35, -b.r * 0.35, b.r * 0.1, 0, 0, b.r); g.addColorStop(0, hsl(hue, 100, 78)); g.addColorStop(0.6, hsl(hue, 90, 58)); g.addColorStop(1, hsl(hue, 80, 38));
        c.fillStyle = g; c.beginPath(); c.arc(0, 0, b.r, 0, TAU); c.fill();
        c.globalAlpha = 0.7; disc(c, -b.r * 0.32, -b.r * 0.34, b.r * 0.18, '#fff'); c.globalAlpha = 1; c.restore();
      } };
  } });

// ---------- Snow ----------
add({ id: 'snow', name: 'Snow', page: 1,
  icon: `<rect width="100" height="100" fill="#283044"/><g stroke="#cfeaff" stroke-width="6" stroke-linecap="round">${[0,60,120].map(a=>`<line x1="50" y1="14" x2="50" y2="86" transform="rotate(${a} 50 50)"/>`).join('')}${[0,60,120,180,240,300].map(a=>`<path d="M42 24 L50 32 L58 24" fill="none" transform="rotate(${a} 50 50)"/>`).join('')}</g><circle cx="50" cy="50" r="6" fill="#fff"/>`,
  make(E) {
    const fl = [], big = [], touch = new Set();
    for (let i = 0; i < 220; i++) fl.push({ x: R(E.W), y: R(E.H), vx: 0, vy: R(25, 70), r: R(1, 3.5), ph: R(TAU) });
    function crystal(c, x, y, r, rot) { c.save(); c.translate(x, y); c.rotate(rot); c.strokeStyle = '#e6f6ff'; c.lineWidth = Math.max(2, r * 0.09); c.lineCap = 'round'; for (let i = 0; i < 6; i++) { c.rotate(TAU / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -r); c.moveTo(0, -r * 0.55); c.lineTo(-r * 0.25, -r * 0.8); c.moveTo(0, -r * 0.55); c.lineTo(r * 0.25, -r * 0.8); c.moveTo(0, -r * 0.3); c.lineTo(-r * 0.18, -r * 0.45); c.moveTo(0, -r * 0.3); c.lineTo(r * 0.18, -r * 0.45); c.stroke(); } c.restore(); }
    return {
      bg: '#0b1426',
      down(p) { touch.add(p); big.push({ x: p.x, y: p.y, r: R(30, 60), rot: R(TAU), sp: R(-1, 1), t: 0 }); if (big.length > 20) big.shift(); snd.chime(); },
      up(p) { touch.delete(p); },
      step(dt) {
        for (const f of fl) {
          f.ph += dt; let ax = Math.sin(f.ph) * 10, ay = 0;
          for (const p of touch) { const dx = f.x - p.x, dy = f.y - p.y, d = Math.hypot(dx, dy) || 1; if (d < 150) { ax += dx / d * (150 - d) * 14; ay += dy / d * (150 - d) * 14; } }
          f.vx = (f.vx + ax * dt) * 0.96; f.x += f.vx * dt; f.y += (f.vy * E.k + ay * dt * 10) * dt;
          if (f.y > E.H + 5) { f.y = -5; f.x = R(E.W); } if (f.y < -10) f.y = E.H; if (f.x < -10) f.x = E.W + 10; if (f.x > E.W + 10) f.x = -10;
        }
        for (let i = big.length - 1; i >= 0; i--) { const b = big[i]; b.t += dt; b.y += 30 * dt; b.rot += b.sp * dt; if (b.y > E.H + 80) big.splice(i, 1); }
      },
      draw(c) {
        for (const f of fl) { c.globalAlpha = 0.5 + f.r / 7; disc(c, f.x, f.y, f.r, '#fff'); }
        c.globalAlpha = 1; for (const b of big) { const s = Math.min(1, b.t * 3); halo(c, b.x, b.y, b.r * 1.8, '#9fd4ff', 0.3); crystal(c, b.x, b.y, b.r * s, b.rot); }
      } };
  } });

// ---------- Spirals ----------
add({ id: 'spirals', name: 'Spirals', page: 1,
  icon: `<rect width="100" height="100" fill="#2a1a2e"/><path d="${(()=>{let d='';for(let i=0;i<=220;i++){const a=i*.16,r=2+i*.19;d+=(i?'L':'M')+(50+Math.cos(a)*r).toFixed(1)+' '+(50+Math.sin(a)*r).toFixed(1)}return d})()}" fill="none" stroke="#ff4f7a" stroke-width="4"/><path d="${(()=>{let d='';for(let i=0;i<=220;i++){const a=i*.16+Math.PI,r=2+i*.19;d+=(i?'L':'M')+(50+Math.cos(a)*r).toFixed(1)+' '+(50+Math.sin(a)*r).toFixed(1)}return d})()}" fill="none" stroke="#22d3ee" stroke-width="4"/><circle cx="50" cy="50" r="6" fill="#fff"/>`,
  make(E) {
    const sp = [];
    const mk = (x, y) => { sp.push({ x, y, t: 0, h: R(360), dir: Math.random() < 0.5 ? 1 : -1, arms: RI(2, 3), rot: R(TAU) }); if (sp.length > 14) sp.shift(); };
    return {
      bg: '#08050a',
      down(p) { mk(p.x, p.y); snd.note(RI(4, 10), 'sine', 1); p.acc = 0; },
      move(p) { p.acc += Math.hypot(p.dx, p.dy); if (p.acc > 140) { p.acc = 0; mk(p.x, p.y); } },
      step(dt) { for (let i = sp.length - 1; i >= 0; i--) { const s = sp[i]; s.t += dt * E.k; s.rot += dt * s.dir * 1.2; if (s.t > 4) sp.splice(i, 1); } },
      draw(c) {
        c.lineCap = 'round'; c.globalCompositeOperation = 'lighter';
        for (const s of sp) {
          const n = Math.min(1, s.t / 1.6) * 160, fade = Math.min(1, (4 - s.t) / 1.2);
          for (let a = 0; a < s.arms; a++) {
            c.strokeStyle = hsl(s.h + a * 120, 100, 60); c.lineWidth = 4; c.globalAlpha = fade; c.beginPath();
            for (let i = 0; i <= n; i++) { const ang = s.rot + i * 0.12 * s.dir + a * TAU / s.arms, r = i * 0.9; const x = s.x + Math.cos(ang) * r, y = s.y + Math.sin(ang) * r; i ? c.lineTo(x, y) : c.moveTo(x, y); }
            c.stroke();
          }
          c.globalAlpha = fade; disc(c, s.x, s.y, 6, '#fff');
        }
        c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      } };
  } });

// ---------- Relief Grid ----------
add({ id: 'relief', name: 'Relief Grid', page: 1,
  icon: `<rect width="100" height="100" fill="#14304a"/>${Array.from({length:16},(_, i)=>{const c=i%4,r=Math.floor(i/4);const cols=['#2f8cb8','#3a9ac8','#5df27a','#d6f03c','#2a7aa8','#1d4a7a','#9af03c','#ff8a1f','#2f8cb8','#3fb87a','#ff8a1f','#ff4f8b','#22d3ee','#5df27a','#ff4f8b','#c34bff'];return `<rect x="${6+c*23}" y="${6+r*23}" width="20" height="20" rx="2" fill="${cols[i]}"/>`}).join('')}<rect x="29" y="29" width="20" height="20" fill="#1d4a7a" stroke="#4fd1ff" stroke-width="2"/>`,
  make(E) {
    let cols, rows, sz, cells;
    function build() { cols = 8; sz = E.W / cols; rows = Math.ceil(E.H / sz); cells = Array.from({ length: cols * rows }, () => ({ h: 0, v: 0 })); }
    build();
    const press = (x, y) => { for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const d = Math.hypot((i + 0.5) * sz - x, (j + 0.5) * sz - y); if (d < sz * 2) { const q = cells[j * cols + i], f = 1 - d / (sz * 2); if (q.h < 0.2 && f > 0.6) snd.note(12 - j % 10, 'sine', 0.2); q.h = Math.max(q.h, f); } } };
    return {
      bg: '#06101c', resize: build,
      down(p) { press(p.x, p.y); }, move(p) { press(p.x, p.y); },
      step(dt) { for (const q of cells) { q.v += -q.h * 40 * dt; q.v *= Math.pow(0.02, dt); q.h += q.v * dt * E.k; if (Math.abs(q.h) < 0.002 && Math.abs(q.v) < 0.01) q.h = q.v = 0; } },
      draw(c) {
        for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
          const q = cells[j * cols + i], h = q.h, x = i * sz, y = j * sz, hue = 200 - (i + j) * 7 + h * 140;
          const lift = h * sz * 0.25, s = sz - 4;
          c.fillStyle = hsl(hue, 70, 18 + Math.max(0, h) * 10); c.fillRect(x + 2, y + 2, s, s);
          c.fillStyle = hsl(hue, 85, 35 + h * 30); rrect(c, x + 2 - lift * 0.5, y + 2 - lift, s, s, 4); c.fill();
          if (h > 0.05) { c.fillStyle = `rgba(255,255,255,${h * 0.25})`; c.fillRect(x + 4 - lift * 0.5, y + 4 - lift, s - 4, s * 0.25); }
        }
      } };
  } });

// ---------- Hearts ----------
add({ id: 'hearts', name: 'Hearts', page: 1,
  icon: `<rect width="100" height="100" fill="#2e1a26"/><path d="M50 78 C10 52 22 18 50 36 C78 18 90 52 50 78Z" fill="#ff4f7a"/><path d="M4 70 C-6 60 0 50 8 56 C14 48 22 58 8 74Z" fill="#ff3b4f"/><path d="M96 70 C106 60 100 50 92 56 C86 48 78 58 92 74Z" fill="#ff8a1f"/>`,
  make(E) {
    const hs = [];
    const mk = (x, y, s) => { hs.push({ x, y, s: R(14, 30) * s, vy: -R(40, 110) * E.k, ph: R(TAU), c: pick(['#ff4f7a', '#ff3b4f', '#ff8a1f', '#ff4fd8', '#ffd31f', '#a855f7']), t: 0 }); if (hs.length > 200) hs.shift(); };
    return {
      bg: '#12070d',
      down(p) { for (let i = 0; i < 7; i++) mk(p.x + R(-30, 30), p.y + R(-20, 20), 1.2); snd.chime(); p.acc = 0; },
      move(p) { p.acc += Math.hypot(p.dx, p.dy); if (p.acc > 22) { p.acc = 0; mk(p.x, p.y, 0.6); } },
      step(dt) { for (let i = hs.length - 1; i >= 0; i--) { const h = hs[i]; h.t += dt; h.ph += dt * 3; h.y += h.vy * dt; h.x += Math.sin(h.ph) * 30 * dt; if (h.y < -60 || h.t > 7) hs.splice(i, 1); } },
      draw(c) { for (const h of hs) { const pop = h.t < 0.3 ? Math.sin(h.t / 0.3 * Math.PI / 2) * 1.2 : 1; const s = h.s * pop; c.globalAlpha = Math.min(1, 7 - h.t); halo(c, h.x, h.y, s * 2.4, h.c, 0.35); heart(c, h.x, h.y, s); c.fillStyle = h.c; c.fill(); } c.globalAlpha = 1; }
    };
  } });

// ---------- Kaleidoscope ----------
add({ id: 'kaleido', name: 'Kaleidoscope', page: 1,
  icon: `<rect width="100" height="100" fill="#262233"/><circle cx="50" cy="50" r="42" fill="none" stroke="#3a3650" stroke-width="2"/>${[0,45,90,135,180,225,270,315].map((a,i)=>`<path d="M50 50 L46 ${i%2?24:10} L50 50 L54 ${i%2?24:10}Z" fill="${['#22d3ee','#ffd31f','#ff4f7a','#5df24a'][i%4]}" transform="rotate(${a} 50 50)"/><path d="M50 50 L44 ${i%2?26:12} L56 ${i%2?26:12}Z" fill="${['#22d3ee','#ffd31f','#ff4f7a','#5df24a'][i%4]}" opacity=".75" transform="rotate(${a} 50 50)"/>`).join('')}<circle cx="50" cy="50" r="8" fill="#fff"/>`,
  make(E) {
    const segs = []; let t = 0, hue = R(360), rot = 0;
    const N = 8;
    return {
      bg: '#06050a',
      down(p) { p.last = { x: p.x, y: p.y }; snd.note(RI(5, 12), 'sine', 0.5); },
      move(p) { if (!p.last) return; hue = (hue + 1.5) % 360; segs.push({ a: { x: p.last.x - E.W / 2, y: p.last.y - E.H / 2 }, b: { x: p.x - E.W / 2, y: p.y - E.H / 2 }, h: hue, t }); p.last = { x: p.x, y: p.y }; if (segs.length > 1500) segs.splice(0, 200); },
      step(dt) { t += dt; rot += dt * 0.15 * E.k; while (segs.length && t - segs[0].t > 6) segs.shift(); },
      draw(c) {
        c.save(); c.translate(E.W / 2, E.H / 2); c.rotate(rot); c.lineCap = 'round'; c.globalCompositeOperation = 'lighter';
        for (let k = 0; k < N; k++) { c.save(); c.rotate(k * TAU / N); if (k % 2) c.scale(1, -1);
          for (const s of segs) { const age = 1 - (t - s.t) / 6; c.globalAlpha = age; c.strokeStyle = hsl(s.h, 100, 60); c.lineWidth = 5; c.beginPath(); c.moveTo(s.a.x, s.a.y); c.lineTo(s.b.x, s.b.y); c.stroke(); }
          c.restore(); }
        c.restore(); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
        halo(c, E.W / 2, E.H / 2, 40, '#ffffff', 0.25);
      } };
  } });

// ---------- Blossom ----------
add({ id: 'blossom', name: 'Blossom', page: 1,
  icon: `<rect width="100" height="100" fill="#2a6a3a"/>${Array.from({length:10},(_, i)=>{const a=i*Math.PI/5;return `<circle cx="${50+Math.cos(a)*30}" cy="${50+Math.sin(a)*30}" r="15" fill="${i%2?'#3bc8ff':'#5df27a'}" stroke="#16402a" stroke-width="2"/>`}).join('')}${Array.from({length:7},(_, i)=>{const a=i*Math.PI*2/7;return `<circle cx="${50+Math.cos(a)*15}" cy="${50+Math.sin(a)*15}" r="11" fill="${i%2?'#ff4f4f':'#ff8a1f'}" stroke="#7a2a1a" stroke-width="2"/>`}).join('')}<circle cx="50" cy="50" r="9" fill="#ffd31f" stroke="#7a5a1a" stroke-width="2"/>`,
  make(E) {
    const fl = [];
    const mk = (x, y) => { const pal = [pick(NEON), pick(NEON), pick(NEON)]; fl.push({ x, y, t: 0, s: R(0.6, 1.2), rot: R(TAU), pal, sway: R(TAU) }); if (fl.length > 12) fl.shift(); };
    return {
      bg: '#081208',
      down(p) { mk(p.x, p.y); [0, 120, 240].forEach((d, i) => setTimeout(() => snd.note(6 + i * 2, 'sine', 0.5), d)); },
      step(dt) { for (const f of fl) { f.t += dt * E.k; f.sway += dt; } },
      draw(c) {
        for (const f of fl) {
          c.save(); c.translate(f.x, f.y); c.rotate(f.rot + Math.sin(f.sway) * 0.08); const s = f.s;
          [[10, 62, 24, 0], [7, 38, 18, 0.35], [6, 18, 13, 0.7]].forEach(([n, dist, pr, delay], L) => {
            for (let i = 0; i < n; i++) { const g = clamp((f.t - delay - i * 0.04) * 3, 0, 1); if (!g) continue; const e = g < 1 ? 1 + Math.sin(g * Math.PI) * 0.3 : 1; const a = i * TAU / n + L * 0.3;
              c.fillStyle = f.pal[L]; c.beginPath(); c.ellipse(Math.cos(a) * dist * s * g, Math.sin(a) * dist * s * g, pr * s * e, pr * s * 0.8 * e, a, 0, TAU); c.fill();
              c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; c.stroke(); }
          });
          const g = clamp((f.t - 1) * 3, 0, 1); disc(c, 0, 0, 12 * s * g, '#ffd31f'); c.restore();
        }
      } };
  } });

// ---------- Marbles ----------
add({ id: 'marbles', name: 'Marbles', page: 1,
  icon: `<rect width="100" height="100" fill="#272233"/><circle cx="34" cy="38" r="28" fill="#ff4f8b"/><circle cx="26" cy="28" r="7" fill="#ffc0d6"/><circle cx="76" cy="70" r="22" fill="#3b8cff"/><circle cx="70" cy="62" r="5" fill="#cfe6ff"/>`,
  make(E) {
    let ms = []; const grabs = new Map();
    function build() { ms = []; for (let i = 0; i < 14; i++) { const r = R(22, 34); ms.push({ x: R(r, E.W - r), y: R(r, E.H - r), vx: R(-80, 80), vy: R(-80, 80), r, h: R(360) }); } }
    build();
    return {
      bg: '#0c0a14', resize: build,
      down(p) { for (const m of ms) if (Math.hypot(m.x - p.x, m.y - p.y) < m.r + 12) { grabs.set(p, m); return; } for (const m of ms) { const dx = m.x - p.x, dy = m.y - p.y, d = Math.hypot(dx, dy) || 1; if (d < 220) { m.vx += dx / d * (220 - d) * 4; m.vy += dy / d * (220 - d) * 4; } } snd.whoosh(); },
      move(p) { const m = grabs.get(p); if (m) { m.x = p.x; m.y = p.y; m.vx = p.vx; m.vy = p.vy; } },
      up(p) { const m = grabs.get(p); if (m) { m.vx = clamp(p.vx, -1500, 1500); m.vy = clamp(p.vy, -1500, 1500); grabs.delete(p); } },
      step(dt) {
        dt = Math.min(dt, 1 / 30);
        const held = new Set(grabs.values());
        for (const m of ms) { if (held.has(m)) continue; m.x += m.vx * dt * E.k; m.y += m.vy * dt * E.k; m.vx *= Math.pow(0.6, dt); m.vy *= Math.pow(0.6, dt);
          if (m.x < m.r) { m.x = m.r; m.vx = Math.abs(m.vx); } if (m.x > E.W - m.r) { m.x = E.W - m.r; m.vx = -Math.abs(m.vx); } if (m.y < m.r) { m.y = m.r; m.vy = Math.abs(m.vy); } if (m.y > E.H - m.r) { m.y = E.H - m.r; m.vy = -Math.abs(m.vy); } }
        for (let i = 0; i < ms.length; i++) for (let j = i + 1; j < ms.length; j++) {
          const a = ms[i], b = ms[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), mm = a.r + b.r;
          if (d < mm && d > 0) { const nx = dx / d, ny = dy / d, o = (mm - d) / 2; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o; const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rv < 0) { a.vx += nx * rv; a.vy += ny * rv; b.vx -= nx * rv; b.vy -= ny * rv; if (rv < -120) PGC.tone(R(1800, 2600), 0.05, 'sine', 0.08); } }
        }
      },
      draw(c) { for (const m of ms) { c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(m.x + 4, m.y + m.r * 0.85, m.r * 0.8, m.r * 0.25, 0, 0, TAU); c.fill(); const g = c.createRadialGradient(m.x - m.r * 0.3, m.y - m.r * 0.35, m.r * 0.1, m.x, m.y, m.r); g.addColorStop(0, hsl(m.h, 100, 80)); g.addColorStop(0.5, hsl(m.h, 90, 58)); g.addColorStop(1, hsl(m.h, 80, 32)); c.fillStyle = g; c.beginPath(); c.arc(m.x, m.y, m.r, 0, TAU); c.fill(); c.globalAlpha = 0.8; disc(c, m.x - m.r * 0.32, m.y - m.r * 0.36, m.r * 0.22, '#fff'); c.globalAlpha = 1; } }
    };
  } });

// ---------- Stars ----------
add({ id: 'stars', name: 'Stars', page: 1,
  icon: `<rect width="100" height="100" fill="#2a2433"/><path d="M50 14 l10 22 24 3-18 16 5 24-21-12-21 12 5-24-18-16 24-3z" fill="#ffd31f"/><path d="M0 52 l10 4-8 8z" fill="#ff4f7a"/><path d="M100 50 l-10 6 8 8z" fill="#3b8cff"/>`,
  make(E) {
    const st = [], sp = new Parts(), sky = []; let shoot = null, t = 0;
    for (let i = 0; i < 90; i++) sky.push({ x: R(E.W), y: R(E.H), r: R(0.5, 1.6), p: R(TAU) });
    return {
      bg: '#06061a',
      down(p) { st.push({ x: p.x, y: p.y, t: 0, r: R(22, 44), rot: R(TAU), c: pick(['#ffd31f', '#ffe16b', '#ff4f7a', '#22d3ee', '#ff8a1f', '#a855f7']) }); if (st.length > 30) st.shift(); for (let i = 0; i < 16; i++) { const a = R(TAU), v = R(60, 220); sp.add({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 2.5, max: 0.8, r: R(1.5, 3), c: '#fff' }); } snd.chime(); },
      step(dt) { t += dt; sp.step(dt); for (const s of st) { s.t += dt; s.y -= 8 * dt; s.rot += dt * (s.t < 0.6 ? 8 : 0.4); } if (!shoot && Math.random() < dt * 0.25 * E.k) shoot = { x: R(E.W * 0.2, E.W), y: R(E.H * 0.3), t: 0 }; if (shoot && (shoot.t += dt) > 1) shoot = null; },
      draw(c) {
        for (const s of sky) { c.globalAlpha = 0.3 + 0.5 * Math.abs(Math.sin(t + s.p)); disc(c, s.x, s.y, s.r, '#fff'); } c.globalAlpha = 1;
        if (shoot) { const x = shoot.x - shoot.t * 500, y = shoot.y + shoot.t * 250; const g = c.createLinearGradient(x, y, x + 120, y - 60); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.strokeStyle = g; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 120, y - 60); c.stroke(); }
        for (const s of st) { const pop = s.t < 0.35 ? Math.sin(s.t / 0.35 * Math.PI / 2) * 1.25 : 1 + Math.sin(s.t * 3) * 0.06; const r = s.r * pop; halo(c, s.x, s.y, r * 2.6, s.c, 0.45); star(c, s.x, s.y, r, r * 0.45, 5, s.rot); c.fillStyle = s.c; c.fill(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2; c.stroke(); }
        for (const p of sp.a) { c.globalAlpha = p.life; disc(c, p.x, p.y, p.r, p.c); } c.globalAlpha = 1;
      } };
  } });

// ---------- Magnets ----------
add({ id: 'magnets', name: 'Magnets', page: 1,
  icon: `<rect width="100" height="100" fill="#272233"/><path d="M28 64 L50 46 L70 30 M50 46 L74 72" stroke="#8a8aa0" stroke-width="3"/><circle cx="26" cy="64" r="16" fill="#ff4f8b"/><circle cx="70" cy="28" r="18" fill="#5df27a"/><circle cx="76" cy="74" r="13" fill="#ffd31f"/><circle cx="52" cy="48" r="8" fill="#22d3ee"/><circle cx="20" cy="58" r="4" fill="#fff" opacity=".6"/><circle cx="64" cy="22" r="5" fill="#fff" opacity=".6"/>`,
  make(E) {
    const bs = [], touch = new Set();
    for (let i = 0; i < 18; i++) bs.push({ x: R(E.W), y: R(E.H), vx: 0, vy: 0, r: R(10, 26), c: pick(NEON) });
    return {
      bg: '#0a0912',
      down(p) { touch.add(p); snd.note(RI(3, 8), 'sine', 0.6); }, up(p) { touch.delete(p); snd.whoosh(); for (const b of bs) { const dx = b.x - p.x, dy = b.y - p.y, d = Math.hypot(dx, dy) || 1; if (d < 200) { b.vx += dx / d * 300; b.vy += dy / d * 300; } } },
      step(dt) {
        dt = Math.min(dt, 1 / 30);
        for (const b of bs) {
          for (const p of touch) { const dx = p.x - b.x, dy = p.y - b.y, d = Math.hypot(dx, dy) || 1; b.vx += dx / d * 1400 * dt; b.vy += dy / d * 1400 * dt; }
          if (!touch.size) { b.vx += R(-20, 20) * dt; b.vy += R(-20, 20) * dt; }
          b.vx *= Math.pow(0.3, dt); b.vy *= Math.pow(0.3, dt); b.x += b.vx * dt * E.k; b.y += b.vy * dt * E.k;
          if (b.x < b.r) { b.x = b.r; b.vx *= -1; } if (b.x > E.W - b.r) { b.x = E.W - b.r; b.vx *= -1; } if (b.y < b.r) { b.y = b.r; b.vy *= -1; } if (b.y > E.H - b.r) { b.y = E.H - b.r; b.vy *= -1; }
        }
        for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) { const a = bs[i], b = bs[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), m = a.r + b.r; if (d < m && d > 0) { const o = (m - d) / 2, nx = dx / d, ny = dy / d; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o; } }
      },
      draw(c) {
        c.strokeStyle = 'rgba(180,180,210,.45)'; c.lineWidth = 2;
        for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) { const a = bs[i], b = bs[j], d = Math.hypot(a.x - b.x, a.y - b.y); if (d < 110) { c.globalAlpha = 1 - d / 110; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); } }
        c.globalAlpha = 1;
        for (const b of bs) { const g = c.createRadialGradient(b.x - b.r * 0.3, b.y - b.r * 0.3, 1, b.x, b.y, b.r); g.addColorStop(0, '#fff'); g.addColorStop(0.3, b.c); g.addColorStop(1, b.c); c.fillStyle = g; c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.fill(); }
      } };
  } });

// ---------- Grid Squares ----------
add({ id: 'gridsquares', name: 'Grid Squares', page: 1,
  icon: `<rect width="100" height="100" fill="#272233"/>${['#c34b7a','#3b82f6','#c8a83a','#3fb87a','#c34bff','#ff6a1f','#9af03c','#e0304a','#3fb8c8'].map((c,i)=>`<rect x="${14+(i%3)*26}" y="${14+Math.floor(i/3)*26}" width="20" height="20" fill="${c}"/>`).join('')}`,
  make(E) {
    let cols, rows, sz, cells; const waves = [];
    function build() { cols = 6; sz = E.W / cols; rows = Math.ceil(E.H / sz); cells = Array.from({ length: cols * rows }, () => ({ c: pick(NEON), n: null, f: 0 })); }
    build();
    const flip = (i, j) => { const q = cells[j * cols + i]; if (!q || q.f > 0) return; q.n = pick(NEON.filter(x => x !== q.c)); q.f = 1; };
    const tap = (x, y) => { const i = Math.floor(x / sz), j = Math.floor(y / sz); if (i < 0 || i >= cols || j < 0 || j >= rows) return; waves.push({ i, j, r: 0 }); flip(i, j); snd.note(RI(4, 14), 'triangle', 0.3); };
    return {
      bg: '#0a0912', resize: build,
      down(p) { tap(p.x, p.y); p.cell = Math.floor(p.x / sz) + ',' + Math.floor(p.y / sz); },
      move(p) { const k = Math.floor(p.x / sz) + ',' + Math.floor(p.y / sz); if (k !== p.cell) { p.cell = k; const i = Math.floor(p.x / sz), j = Math.floor(p.y / sz); flip(i, j); snd.note(RI(4, 14), 'triangle', 0.15); } },
      step(dt) {
        for (let w = waves.length - 1; w >= 0; w--) { const W = waves[w], prev = Math.floor(W.r); W.r += dt * 8 * E.k; const now = Math.floor(W.r); if (now > prev) for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) if (Math.max(Math.abs(i - W.i), Math.abs(j - W.j)) === now) flip(i, j); if (W.r > 12) waves.splice(w, 1); }
        for (const q of cells) if (q.f > 0) { q.f -= dt * 3.5; if (q.f < 0.5 && q.n) { q.c = q.n; q.n = null; } if (q.f < 0) q.f = 0; }
      },
      draw(c) { for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const q = cells[j * cols + i], s = Math.abs(Math.cos(q.f * Math.PI)); c.save(); c.translate((i + 0.5) * sz, (j + 0.5) * sz); c.scale(1, s || 0.02); c.fillStyle = q.c; rrect(c, -sz / 2 + 5, -sz / 2 + 5, sz - 10, sz - 10, 6); c.fill(); c.restore(); } }
    };
  } });

// ---------- Pendulum ----------
add({ id: 'pendulum', name: 'Pendulum', page: 1,
  icon: `<rect width="100" height="100" fill="#272233"/><path d="M10 78 Q40 100 72 82" stroke="#2a8aa8" stroke-width="4" fill="none"/><line x1="38" y1="12" x2="68" y2="78" stroke="#ddd" stroke-width="5"/><circle cx="38" cy="12" r="9" fill="#ff4f8b"/><circle cx="38" cy="12" r="4" fill="#fff"/><circle cx="68" cy="80" r="18" fill="#ffb020"/><circle cx="62" cy="74" r="5" fill="#ffe0a0"/>`,
  make(E) {
    let ps = [];
    function build() { ps = []; const n = 9; for (let i = 0; i < n; i++) ps.push({ x: (i + 0.5) * E.W / n, L: E.H * (0.35 + i * 0.045), a: 0, v: 0, c: NEON[i % 8], trail: [] }); }
    build();
    const bob = q => ({ x: q.x + Math.sin(q.a) * q.L, y: 30 + Math.cos(q.a) * q.L });
    return {
      bg: '#08070f', resize: build,
      down(p) { let hit = false; for (const q of ps) { const b = bob(q); if (Math.hypot(b.x - p.x, b.y - p.y) < 40) { q.hold = p; hit = true; } } if (!hit) { ps.forEach(q => q.v += (p.x < E.W / 2 ? 1.6 : -1.6)); snd.whoosh(); } },
      move(p) { for (const q of ps) { if (q.hold === p) { q.a = clamp(Math.atan2(p.x - q.x, p.y - 30), -1.4, 1.4); q.v = 0; continue; } const b = bob(q); if (Math.hypot(b.x - p.x, b.y - p.y) < 34) q.v += p.vx * 0.0015; } },
      up(p) { for (const q of ps) if (q.hold === p) { q.hold = null; snd.note(RI(5, 12), 'sine', 0.5); } },
      step(dt) { const sub = 3, d = dt / sub; for (const q of ps) { for (let s = 0; s < sub; s++) if (!q.hold) { q.v += -(900 * E.k / q.L) * Math.sin(q.a) * d; q.v *= 0.9995; q.a += q.v * d; } const b = bob(q); q.trail.push(b); if (q.trail.length > 40) q.trail.shift(); } },
      draw(c) {
        c.strokeStyle = '#3a3f55'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 30); c.lineTo(E.W, 30); c.stroke();
        for (const q of ps) {
          c.lineCap = 'round';
          for (let i = 1; i < q.trail.length; i++) { c.globalAlpha = i / q.trail.length * 0.5; c.strokeStyle = q.c; c.lineWidth = 4; c.beginPath(); c.moveTo(q.trail[i - 1].x, q.trail[i - 1].y); c.lineTo(q.trail[i].x, q.trail[i].y); c.stroke(); }
          c.globalAlpha = 1; const b = bob(q); c.strokeStyle = '#ccd'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(q.x, 30); c.lineTo(b.x, b.y); c.stroke();
          disc(c, q.x, 30, 5, '#fff'); halo(c, b.x, b.y, 40, q.c, 0.4); disc(c, b.x, b.y, 17, q.c); disc(c, b.x - 5, b.y - 5, 5, 'rgba(255,255,255,.6)');
        }
      } };
  } });
}
