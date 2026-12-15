'use strict';
/* Balloon Park Manager renderer: a sunny theme park seen from above at an
   angle. Each ride has its own animated model (a striped carousel, an
   upright Ferris wheel, a looping coaster track and spinning tea cups)
   drawn over its click circle. Guests are little people with shadows,
   patience bubbles and confetti. A wooden sign board shows the day clock,
   revenue progress, guest mood and balloons left. Reads the state and
   draws it; it never changes the rules.

   The stage stays 640 x 400 at a fixed shape, because game.js turns
   mouse positions into park positions with that size. */
const RENDER = (() => {
  const D = DATA, W = D.WORLD.w, H = D.WORLD.h;
  const TAU = Math.PI * 2;
  const INK = '#2b1d14';
  const FONT = "'Trebuchet MS',Verdana,sans-serif";
  const rnd = n => FX.rnd(n);
  const calmQuery = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const look = { last: 0 };
  let ctx;

  function init(cv) { ctx = cv.getContext('2d'); }

  /** Sizes the canvas to its CSS box (kept at the stage's shape) and maps the 640 x 400 stage onto it. */
  function begin() {
    const c = ctx.canvas, ratio = Math.min(2, window.devicePixelRatio || 1), r = c.getBoundingClientRect();
    const pw = Math.max(1, Math.round((r.width || W) * ratio)), ph = Math.max(1, Math.round((r.height || H) * ratio));
    if (c.width !== pw || c.height !== ph) { c.width = pw; c.height = ph; }
    const v = FX.view, now = performance.now() / 1000;
    v.dt = Math.min(0.05, look.last ? now - look.last : 0); look.last = now;
    v.t += v.dt; v.calm = calmQuery.matches;
    v.k = Math.min(pw / W, ph / H); v.x = 0; v.y = 0; v.w = W; v.h = H;
    ctx.setTransform(v.k, 0, 0, v.k, 0, 0);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    return v;
  }

  /** One cached canvas per key; rebuilt, and the old one dropped, when the scale changes. */
  const layers = {};
  function layer(key, w, h, paint) {
    const scale = FX.view.k, hit = layers[key];
    if (hit && hit.k === scale) return hit.canvas;
    const c = document.createElement('canvas');
    c.width = Math.ceil(w * scale); c.height = Math.ceil(h * scale);
    const g = c.getContext('2d'); g.scale(scale, scale); g.lineJoin = 'round'; g.lineCap = 'round';
    paint(g, w, h);
    layers[key] = { k: scale, canvas: c };
    return c;
  }

  // ---------- park grounds (painted once) ----------
  function tree(g, x, y, s) {
    FX.shadow(g, x + 4, y + 6, 14 * s, 5 * s, 0.25);
    g.fillStyle = '#6d4c41'; g.fillRect(x - 2 * s, y - 6 * s, 4 * s, 10 * s);
    for (const [dx, dy, r, c] of [[0, -14, 12, '#2e7d32'], [-7, -10, 9, '#388e3c'], [7, -10, 9, '#388e3c'], [-2, -17, 7, '#43a047']]) {
      FX.disc(g, x + dx * s, y + dy * s, r * s); g.fillStyle = c; g.fill();
    }
  }
  function paintPark(g) {
    g.fillStyle = FX.fade(g, 0, 0, 0, H, ['#8bc34a', '#7cb342', '#689f38']); g.fillRect(0, 0, W, H);
    for (let i = 0; i < 260; i++) { g.fillStyle = i % 3 ? 'rgba(255,255,255,.06)' : 'rgba(0,60,0,.08)'; FX.disc(g, rnd(i) * W, rnd(i * 7) * H, 2 + rnd(i * 3) * 6, 1 + rnd(i * 5) * 2); g.fill(); }
    for (let i = 0; i < 30; i++) { const c = ['#fff59d', '#f8bbd0', '#ffffff', '#b39ddb'][i % 4]; g.fillStyle = c; FX.disc(g, rnd(i * 11) * W, 50 + rnd(i * 13) * (H - 70), 1.6); g.fill(); }
    // paths, kept to the old routes: border, then fill, then paving dots
    const paths = g2 => {
      g2.beginPath(); g2.moveTo(60, H - 20); g2.quadraticCurveTo(200, 300, 320, 210);
      g2.moveTo(320, 210); g2.quadraticCurveTo(450, 160, 560, 90);
      g2.moveTo(320, 210); g2.lineTo(160, 290);
    };
    g.lineCap = 'round';
    g.strokeStyle = '#a1887f'; g.lineWidth = 28; paths(g); g.stroke();
    g.strokeStyle = '#efe3d0'; g.lineWidth = 22; paths(g); g.stroke();
    g.strokeStyle = 'rgba(160,130,100,.35)'; g.lineWidth = 2; g.setLineDash([2, 9]); paths(g); g.stroke(); g.setLineDash([]);
    // pond, trees, benches, stalls
    FX.disc(g, 560, 300, 58, 30); g.fillStyle = '#4fc3f7'; g.fill(); g.strokeStyle = '#8d6e63'; g.lineWidth = 3; g.stroke();
    FX.disc(g, 548, 292, 24, 8); g.fillStyle = 'rgba(255,255,255,.35)'; g.fill();
    for (const [x, y] of [[528, 312], [588, 296]]) { g.fillStyle = '#fff'; FX.disc(g, x, y, 5, 3); g.fill(); g.fillStyle = '#ffb300'; g.fillRect(x + 4, y - 1, 3, 2); }
    for (const [x, y, s] of [[18, 70, 1], [30, 180, 1.1], [610, 170, 1], [400, 340, 0.9], [250, 60, 0.9], [620, 380, 1.1], [270, 370, 1], [380, 52, 0.8]]) tree(g, x, y, s);
    for (const [x, y, c] of [[420, 270, '#ef5350'], [230, 200, '#42a5f5']]) {             // snack stalls
      FX.shadow(g, x, y + 12, 18, 5, 0.25);
      g.fillStyle = '#fff8e1'; g.fillRect(x - 14, y - 6, 28, 18);
      for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#fff' : c; FX.poly(g, [x - 16 + i * 8, y - 6, x - 8 + i * 8, y - 6, x - 8 + i * 8, y - 14, x - 16 + i * 8, y - 14]); g.fill(); }
    }
    // entrance arch
    g.fillStyle = '#8d6e63'; FX.box(g, 28, H - 92, 14, 72, 4); g.fill(); FX.box(g, 72, H - 92, 14, 72, 4); g.fill();
    g.fillStyle = '#ec407a'; FX.box(g, 22, H - 100, 70, 16, 6); g.fill();
    FX.text(g, 'WELCOME', 57, H - 88.5, { size: 9, weight: 900, font: FONT, color: '#fff' });
    for (const [x, c] of [[34, '#ffd54f'], [80, '#42a5f5']]) { g.strokeStyle = '#5d4037'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, H - 100); g.lineTo(x, H - 116); g.stroke(); FX.disc(g, x, H - 122, 7, 9); g.fillStyle = c; g.fill(); }
  }

  // ---------- rides ----------
  function carousel(r, t, fast) {
    const { x, y } = r, R = r.r;
    FX.shadow(ctx, x, y + R * 0.55, R + 4, R * 0.35, 0.28);
    FX.disc(ctx, x, y + 8, R, R * 0.45); FX.ink(ctx, '#ffe0b2', 2, '#8d6e63');
    const spin = t * (fast ? 3 : 1);
    for (let i = 0; i < 6; i++) {                                          // horses bobbing round
      const a = spin + i / 6 * TAU, hx = x + Math.cos(a) * R * 0.72, hy = y + 6 + Math.sin(a) * R * 0.3 - Math.abs(Math.sin(t * 4 + i)) * 4;
      ctx.strokeStyle = '#bdbdbd'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(hx, hy - 22); ctx.lineTo(hx, hy + 4); ctx.stroke();
      FX.disc(ctx, hx, hy, 6, 4); FX.ink(ctx, ['#fff', '#ffcc80', '#b3e5fc'][i % 3], 1, INK);
    }
    ctx.fillStyle = '#fff3e0'; ctx.fillRect(x - 2, y - R * 0.6, 4, R * 0.6 + 8);
    for (let i = 0; i < 12; i++) {                                          // striped canopy
      const a0 = spin * 0.3 + i / 12 * TAU, a1 = a0 + TAU / 12;
      ctx.beginPath(); ctx.moveTo(x, y - R * 0.95);
      ctx.lineTo(x + Math.cos(a0) * R, y - R * 0.45 + Math.sin(a0) * R * 0.3); ctx.lineTo(x + Math.cos(a1) * R, y - R * 0.45 + Math.sin(a1) * R * 0.3); ctx.closePath();
      ctx.fillStyle = i % 2 ? r.color : '#fff'; ctx.fill();
    }
    FX.disc(ctx, x, y - R * 0.98, 4); ctx.fillStyle = '#ffd54f'; ctx.fill();
  }
  function ferris(r, t, fast) {
    const { x, y } = r, R = r.r;
    FX.shadow(ctx, x, y + R + 6, R * 0.8, 8, 0.28);
    ctx.strokeStyle = '#6a1b9a'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x - R * 0.6, y + R + 6); ctx.lineTo(x, y); ctx.lineTo(x + R * 0.6, y + R + 6); ctx.stroke();
    const spin = t * (fast ? 1.6 : 0.5);
    ctx.strokeStyle = r.color; ctx.lineWidth = 3; FX.disc(ctx, x, y, R); ctx.stroke(); FX.disc(ctx, x, y, R * 0.55); ctx.stroke();
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 8; i++) { const a = spin + i / 8 * TAU; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); ctx.stroke(); }
    for (let i = 0; i < 8; i++) {
      const a = spin + i / 8 * TAU, gx = x + Math.cos(a) * R, gy = y + Math.sin(a) * R;
      ctx.strokeStyle = '#555'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + 5); ctx.stroke();
      FX.box(ctx, gx - 6, gy + 4, 12, 9, 3); FX.ink(ctx, ['#ffd54f', '#4fc3f7', '#ef5350', '#81c784'][i % 4], 1, INK);
    }
    FX.disc(ctx, x, y, 6); FX.ink(ctx, '#fff', 2, '#6a1b9a');
  }
  function coaster(r, t, fast) {
    const { x, y } = r, R = r.r;
    const pt = a => [x + Math.cos(a) * R * 1.1, y + Math.sin(a) * R * 0.55 - Math.sin(a * 2) * 10];
    FX.shadow(ctx, x, y + R * 0.5, R * 1.15, R * 0.35, 0.22);
    for (let i = 0; i < 14; i++) { const [px, py] = pt(i / 14 * TAU); ctx.fillStyle = '#90a4ae'; ctx.fillRect(px - 1.5, py, 3, 16); }       // supports
    ctx.strokeStyle = '#1565c0'; ctx.lineWidth = 7; ctx.beginPath();
    for (let i = 0; i <= 64; i++) { const [px, py] = pt(i / 64 * TAU); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke();
    ctx.strokeStyle = r.color; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1; ctx.setLineDash([2, 4]); ctx.stroke(); ctx.setLineDash([]);
    const head = t * (fast ? 2.6 : 1.1);
    for (let k = 0; k < 4; k++) {                                          // train of cars
      const [cx, cy] = pt(head - k * 0.2);
      FX.box(ctx, cx - 7, cy - 6, 14, 10, 3); FX.ink(ctx, k ? '#ffeb3b' : '#ef5350', 1.2, INK);
    }
    FX.disc(ctx, x, y, 14, 8); FX.ink(ctx, '#e3f2fd', 1.5, '#1565c0');      // station
  }
  function teacups(r, t, fast) {
    const { x, y } = r, R = r.r;
    FX.shadow(ctx, x, y + R * 0.5, R + 4, R * 0.35, 0.25);
    FX.disc(ctx, x, y + 4, R, R * 0.55); FX.ink(ctx, '#c8e6c9', 2, '#2e7d32');
    const spin = t * (fast ? 3.5 : 1.2);
    for (let i = 0; i < 3; i++) {
      const a = spin + i / 3 * TAU, cx = x + Math.cos(a) * R * 0.55, cy = y + 2 + Math.sin(a) * R * 0.3;
      FX.disc(ctx, cx, cy, 10, 7); FX.ink(ctx, ['#f48fb1', '#fff59d', '#81d4fa'][i], 1.5, INK);
      FX.disc(ctx, cx, cy - 2, 7, 3.5); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx + 10, cy, 3, -1.4, 1.4); ctx.stroke();
    }
    FX.disc(ctx, x, y + 2, 5); FX.ink(ctx, '#fff', 1, '#2e7d32');
  }
  const RIDES = { carousel, ferris, coaster, teacups };

  function rideLabels(r, t) {
    const full = r.riders.length >= r.cap;
    const txt = `${r.riders.length}/${r.cap}`;
    FX.box(ctx, r.x - 18, r.y - r.r - 22, 36, 15, 7); FX.ink(ctx, full ? '#ef5350' : 'rgba(255,255,255,.92)', 1.2, INK);
    FX.text(ctx, txt, r.x, r.y - r.r - 11, { size: 10, weight: 900, font: FONT, color: full ? '#fff' : INK });
    ctx.font = `900 10px ${FONT}`; const nw = ctx.measureText(r.name).width + 14;
    FX.box(ctx, r.x - nw / 2, r.y + r.r + 6, nw, 15, 7); FX.ink(ctx, 'rgba(43,29,20,.78)');
    FX.text(ctx, r.name, r.x, r.y + r.r + 17, { size: 10, weight: 900, font: FONT, color: '#fff8e1' });
    if (r.boostT > 0) {
      FX.glow(ctx, r.x, r.y, r.r + 16, '#ffd54f', 0.35 + (FX.view.calm ? 0 : Math.sin(t * 10) * 0.1));
      FX.text(ctx, '⚡', r.x + r.r + 6, r.y - r.r + 4, { size: 16, weight: 900, font: FONT, color: '#ffd54f', line: INK, width: 3 });
    }
  }

  function guest(g, t, st) {
    const riding = g.state === 'riding';
    if (riding) return;                                                    // riders sit inside their ride
    const bob = Math.sin(t * 6 + g.spin) * 1.5, x = g.x, y = g.y + bob;
    FX.shadow(ctx, g.x, g.y + 9, 6, 2.2, 0.25);
    ctx.fillStyle = '#455a64'; ctx.fillRect(x - 3, y + 2, 2.5, 6); ctx.fillRect(x + 0.5, y + 2, 2.5, 6);
    FX.box(ctx, x - 5, y - 6, 10, 10, 3); FX.ink(ctx, g.color, 1, INK);
    FX.disc(ctx, x, y - 10, 4.5); FX.ink(ctx, '#f1c9a5', 1, INK);
    ctx.fillStyle = INK; FX.disc(ctx, x, y - 13, 4.5, 2.2); ctx.fill();
    if (g.state === 'leave' && g.angry) { FX.text(ctx, '💢', x + 7, y - 16, { size: 10, font: FONT }); return; }
    if (g.state !== 'leave' && g.patience < 12) {
      const col = g.patience < 6 ? '#ef5350' : '#ffd54f';
      FX.disc(ctx, x, y - 24, 6); FX.ink(ctx, col, 1.2, INK);
      FX.text(ctx, '!', x, y - 20.5, { size: 10, weight: 900, font: FONT, color: INK });
    }
  }

  // ---------- frame ----------
  function hud(s) {
    const st = s.s;
    FX.box(ctx, 8, 6, W - 16, 32, 10); FX.ink(ctx, FX.fade(ctx, 0, 6, 0, 38, ['#a1714f', '#7b5236']), 2, INK);
    FX.text(ctx, 'Balloon Park', 20, 27, { size: 15, weight: 900, font: FONT, align: 'left', color: '#ffe082' });
    const tx = 130;                                                         // closing clock
    FX.disc(ctx, tx, 22, 10); FX.ink(ctx, '#fff8e1', 1.5, INK);
    const frac = Math.max(0, st.dayT / D.DAY_LEN);
    ctx.beginPath(); ctx.moveTo(tx, 22); ctx.arc(tx, 22, 8, -Math.PI / 2, -Math.PI / 2 + frac * TAU); ctx.closePath(); ctx.fillStyle = frac < 0.2 ? '#ef5350' : '#ffb300'; ctx.fill();
    FX.text(ctx, `${Math.ceil(st.dayT)}s`, tx + 15, 27, { size: 12, weight: 900, font: FONT, align: 'left', color: '#fff8e1' });
    FX.text(ctx, `$${st.revenue}`, 210, 27, { size: 14, weight: 900, font: FONT, align: 'left', color: '#c5e1a5' });
    FX.bar(ctx, 260, 15, 130, 14, st.revenue / D.REVENUE_TARGET, ['#c5e1a5', '#43a047']);
    FX.text(ctx, `/ $${D.REVENUE_TARGET}`, 396, 27, { size: 11, weight: 700, font: FONT, align: 'left', color: '#ffe0b2' });
    FX.text(ctx, `😊 ${st.happy}   😠 ${st.angry}   👥 ${st.guests.length}`, 530, 27, { size: 12, weight: 900, font: FONT, color: '#fff8e1' });
    for (let i = 0; i < 3; i++) {                                           // balloons left
      const bx = W - 22 - i * 13, on = i < st.balloons;
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(bx, 24); ctx.lineTo(bx, 32); ctx.stroke();
      FX.disc(ctx, bx, 18, 5, 6.5); FX.ink(ctx, on ? '#f06292' : 'rgba(255,255,255,.15)', 1, INK);
    }
  }

  function draw(s, dt) {
    const v = begin();
    ctx.drawImage(layer('park', W, H, paintPark), 0, 0, W, H);
    const st = s.s; if (!st) return;
    const t = st.time, shx = st.shake ? (Math.random() - 0.5) * st.shake : 0;
    ctx.save(); ctx.translate(shx, 0);
    // bunting
    ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(30, 44); ctx.quadraticCurveTo(W / 2, 84, W - 30, 44); ctx.stroke();
    for (let i = 0; i < 16; i++) {
      const k = i / 15, x = 30 + k * (W - 60), y = 44 + Math.sin(k * Math.PI) * 20 * 0.98 + 1;
      FX.poly(ctx, [x - 6, y, x + 6, y, x, y + 11 + (v.calm ? 0 : Math.sin(t * 3 + i) * 1.5)]); ctx.fillStyle = ['#ec407a', '#42a5f5', '#ffd54f', '#66bb6a'][i % 4]; ctx.fill();
    }
    const items = [];
    for (const r of st.rides) items.push({ y: r.y + r.r * 0.5, f: () => (RIDES[r.id] || carousel)(r, t, r.boostT > 0) });
    for (const g of st.guests) items.push({ y: g.y + 8, f: () => guest(g, t, st) });
    items.sort((a, b) => a.y - b.y).forEach(it => it.f());
    for (const r of st.rides) rideLabels(r, t);
    for (const p of st.parts) {                                             // confetti from the sim
      ctx.globalAlpha = Math.max(0, Math.min(1, p.t * 2)); ctx.fillStyle = p.color;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.x * 0.1 + p.t * 8); ctx.fillRect(-2.5, -1.2, 5, 2.4); ctx.restore();
    }
    ctx.globalAlpha = 1; ctx.restore();
    hud(s);
    if (s.msg && s.msgT > 0) {
      ctx.globalAlpha = Math.min(1, s.msgT * 2);
      ctx.font = `900 13px ${FONT}`; const tw = ctx.measureText(s.msg).width + 30;
      FX.box(ctx, W / 2 - tw / 2, H - 38, tw, 26, 13); FX.ink(ctx, 'rgba(255,248,225,.95)', 2, '#ec407a');
      FX.text(ctx, s.msg, W / 2, H - 20.5, { size: 13, weight: 900, font: FONT, color: '#ad1457' });
      ctx.globalAlpha = 1;
    }
  }

  /** Win or lose card over the last frame. */
  function overlay(title, sub, color) {
    ctx.fillStyle = 'rgba(30,20,10,.35)'; ctx.fillRect(0, 0, W, H);
    FX.box(ctx, 130, 130, 380, 150, 18); FX.ink(ctx, 'rgba(255,248,225,.97)', 3, color);
    FX.text(ctx, title, W / 2, 182, { size: 32, weight: 900, font: FONT, color, line: '#fff', width: 5 });
    FX.text(ctx, sub, W / 2, 216, { size: 14, weight: 700, font: FONT, color: '#5d4037', fit: 350 });
    ctx.globalAlpha = FX.view.calm ? 1 : 0.65 + Math.sin(FX.view.t * 3) * 0.35;
    FX.text(ctx, 'Press Enter to open again', W / 2, 252, { size: 14, weight: 900, font: FONT, color: '#ad1457' });
    ctx.globalAlpha = 1;
  }

  function title() {
    const v = begin(), t = v.t;
    ctx.drawImage(layer('park', W, H, paintPark), 0, 0, W, H);
    const demo = D.RIDES.map(r => ({ ...r, riders: [], boostT: 0 }));
    demo.forEach(r => (RIDES[r.id] || carousel)(r, t, false));
    for (let i = 0; i < 9; i++) {                                           // balloons drifting up
      const x = 40 + rnd(i) * (W - 80), y = v.calm ? 120 + rnd(i * 3) * 200 : H + 30 - ((t * (18 + rnd(i * 5) * 20) + rnd(i * 7) * H) % (H + 60));
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(x, y + 12); ctx.quadraticCurveTo(x + 4, y + 22, x, y + 32); ctx.stroke();
      FX.disc(ctx, x, y, 9, 12); FX.ink(ctx, ['#f06292', '#ffd54f', '#4fc3f7', '#81c784', '#ba68c8'][i % 5], 1, INK);
      FX.disc(ctx, x - 3, y - 4, 2.5, 3.5); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,248,225,.25)'; ctx.fillRect(0, 0, W, H);
    FX.box(ctx, 110, 70, 420, 250, 22); FX.ink(ctx, 'rgba(255,248,225,.96)', 3, '#ec407a');
    FX.text(ctx, 'Balloon Park', W / 2, 118, { size: 44, weight: 900, font: FONT, color: '#ec407a', line: '#fff', width: 6 });
    FX.text(ctx, 'MANAGER', W / 2, 150, { size: 22, weight: 900, font: FONT, color: '#6d4c41' });
    FX.text(ctx, 'Keep them smiling until closing time', W / 2, 176, { size: 13, weight: 700, font: FONT, color: '#ad1457' });
    ['Run the park for one day — guests ride, you earn', 'Click a ride to BOOST it (faster cycle)', 'Click a guest to give a balloon (+patience, +$1, 3 total)', `Reach $${D.REVENUE_TARGET} before closing`]
      .forEach((l, i) => FX.text(ctx, l, W / 2, 204 + i * 20, { size: 12.5, weight: 700, font: FONT, color: '#5d4037', fit: 390 }));
    ctx.globalAlpha = v.calm ? 1 : 0.65 + Math.sin(t * 3) * 0.35;
    FX.text(ctx, 'Press Enter to open the gates', W / 2, 300, { size: 18, weight: 900, font: FONT, color: '#2e7d32' });
    ctx.globalAlpha = 1;
  }

  return { init, draw, title, overlay };
})();
if (typeof module !== 'undefined') module.exports = RENDER;
