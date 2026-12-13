'use strict';
// Balloon Park Manager — canvas renderer.
// Carnival park: sky, bunting, detailed rides, guests with patience, HUD.
const RENDER = (() => {
  const D = DATA, W = D.WORLD.w, H = D.WORLD.h;
  const FX = (typeof window !== 'undefined' ? window.FX : require('./fx.js'));
  let ctx, scroll = 0, T = 0;
  function init(cv) { ctx = cv.getContext('2d'); }

  function shade(hex, f) {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.max(0, Math.min(255, ((n >> 16) & 255) * (1 + f)));
    const g = Math.max(0, Math.min(255, ((n >> 8) & 255) * (1 + f)));
    const b = Math.max(0, Math.min(255, (n & 255) * (1 + f)));
    return 'rgb(' + (r | 0) + ',' + (g | 0) + ',' + (b | 0) + ')';
  }

  // ---------- scenery ----------
  function scenery(dt) {
    T += dt;
    scroll += dt * 30;
    // sky
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#7ec8f0'); g.addColorStop(0.7, '#b8e0f5'); g.addColorStop(1, '#d8ecd8');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // sun
    FX.glow(ctx, W - 70, 52, 60, '#fff3b0', 0.6);
    ctx.fillStyle = '#fff6c8'; ctx.beginPath(); ctx.arc(W - 70, 52, 22, 0, 7); ctx.fill();
    // clouds drifting
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 5; i++) {
      const cx = ((i * 170 + T * (8 + i * 3)) % (W + 160)) - 80;
      const cy = 30 + (i * 37) % 70;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 26, 12, 0, 0, 7);
      ctx.ellipse(cx + 18, cy - 6, 20, 11, 0, 0, 7);
      ctx.ellipse(cx - 20, cy - 4, 16, 9, 0, 0, 7);
      ctx.fill();
    }
    // distant tree line
    ctx.fillStyle = '#5a8a48';
    for (let i = 0; i < 16; i++) {
      const x = i * 46 - (scroll * 0.15 % 46);
      ctx.beginPath(); ctx.arc(x, H - 118 + (i % 3) * 8, 22 + (i % 4) * 6, 0, 7); ctx.fill();
    }
    // grass
    const gg = ctx.createLinearGradient(0, H - 130, 0, H);
    gg.addColorStop(0, '#8bc34a'); gg.addColorStop(1, '#558b2f');
    ctx.fillStyle = gg; ctx.fillRect(0, H - 130, W, 130);
    // grass texture tufts
    ctx.strokeStyle = 'rgba(30,80,20,0.4)'; ctx.lineWidth = 1.5;
    for (let i = 0; i < 40; i++) {
      const x = (i * 61 + scroll * 0.5) % W, y = H - 100 + ((i * 83) % 90);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 3, y - 6); ctx.moveTo(x + 3, y); ctx.lineTo(x + 5, y - 5); ctx.stroke();
    }
    // flower dots
    for (let i = 0; i < 26; i++) {
      ctx.fillStyle = ['#ec407a', '#ffd54f', '#fff'][i % 3];
      ctx.beginPath(); ctx.arc((i * 97 + scroll * 0.3) % W, H - 60 + ((i * 53) % 50), 2.5, 0, 7); ctx.fill();
    }
    // paths
    ctx.strokeStyle = '#e8d8b8'; ctx.lineWidth = 26; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(60, H - 10); ctx.quadraticCurveTo(200, H - 160, 320, H - 190); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(320, H - 190); ctx.quadraticCurveTo(450, H - 240, 560, H - 310); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(320, H - 190); ctx.lineTo(160, H - 110); ctx.stroke();
    // path edge stones
    ctx.fillStyle = 'rgba(120,100,70,0.5)';
    for (let i = 0; i < 10; i++) {
      ctx.beginPath(); ctx.arc(90 + i * 24, H - 20 - i * 16, 3, 0, 7); ctx.fill();
    }
    // bunting across the park
    ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(30, 40); ctx.quadraticCurveTo(W / 2, 95, W - 30, 40); ctx.stroke();
    const flagCols = ['#ec407a', '#42a5f5', '#ffd54f', '#66bb6a', '#ab47bc'];
    for (let i = 0; i < 14; i++) {
      const t = i / 13, x = 30 + t * (W - 60), y = 40 + Math.sin(t * Math.PI) * 52 * 0.85 + Math.sin(T * 2 + i) * 1.5;
      ctx.fillStyle = flagCols[i % 5];
      ctx.beginPath(); ctx.moveTo(x - 7, y); ctx.lineTo(x + 7, y); ctx.lineTo(x, y + 13); ctx.closePath(); ctx.fill();
    }
    // entrance gate
    ctx.fillStyle = '#8d6e63';
    ctx.fillRect(24, H - 105, 16, 75); ctx.fillRect(66, H - 105, 16, 75);
    ctx.fillStyle = '#ec407a'; ctx.fillRect(20, H - 110, 70, 12);
    ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 2; ctx.strokeRect(20, H - 110, 70, 12);
    // balloons tied to gate
    for (let i = 0; i < 3; i++) {
      const bx = 30 + i * 25, by = H - 118 - Math.sin(T * 2 + i) * 4;
      FX.glow(ctx, bx, by, 12, flagCols[i], 0.4);
      ctx.fillStyle = flagCols[i];
      ctx.beginPath(); ctx.ellipse(bx, by, 7, 9, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 1; ctx.stroke();
    }
  }

  // ---------- rides ----------
  function ride(ctx, r, st) {
    ctx.save();
    // shadow
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.beginPath(); ctx.ellipse(r.x, r.y + r.r * 0.72, r.r * 1.05, r.r * 0.32, 0, 0, 7); ctx.fill();

    if (r.id === 'ferris') {
      // wheel: rim + spokes + gondolas
      const rot = st.time * (r.boostT > 0 ? 0.9 : 0.35);
      ctx.strokeStyle = '#eceff1'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(r.x, r.y - 40, r.r, 0, 7); ctx.stroke();
      ctx.strokeStyle = '#b0bec5'; ctx.lineWidth = 2.5;
      for (let i = 0; i < 8; i++) {
        const a = rot + i * Math.PI / 4;
        ctx.beginPath(); ctx.moveTo(r.x, r.y - 40); ctx.lineTo(r.x + Math.cos(a) * r.r, r.y - 40 + Math.sin(a) * r.r); ctx.stroke();
      }
      // support legs
      ctx.strokeStyle = '#78909c'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(r.x - 12, r.y - 40 + r.r); ctx.lineTo(r.x - 34, r.y + r.r * 0.8); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(r.x + 12, r.y - 40 + r.r); ctx.lineTo(r.x + 34, r.y + r.r * 0.8); ctx.stroke();
      // gondolas
      for (let i = 0; i < 8; i++) {
        const a = rot + i * Math.PI / 4;
        const gx = r.x + Math.cos(a) * r.r, gy = r.y - 40 + Math.sin(a) * r.r;
        ctx.strokeStyle = '#546e7a'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + 10); ctx.stroke();
        ctx.fillStyle = r.color;
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(gx - 7, gy + 10, 14, 10, 3) : ctx.rect(gx - 7, gy + 10, 14, 10); ctx.fill();
        ctx.strokeStyle = '#37474f'; ctx.lineWidth = 1; ctx.stroke();
      }
      ctx.fillStyle = '#ffd54f'; ctx.beginPath(); ctx.arc(r.x, r.y - 40, 8, 0, 7); ctx.fill();
      ctx.strokeStyle = '#8d6e63'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(r.x, r.y - 32); ctx.lineTo(r.x, r.y + r.r * 0.75); ctx.stroke();
    } else if (r.id === 'carousel') {
      // canopy + pole + horses
      ctx.fillStyle = '#8d6e63'; ctx.fillRect(r.x - 4, r.y - 10, 8, r.r * 0.9);
      ctx.fillStyle = r.color;
      ctx.beginPath(); ctx.arc(r.x, r.y - 16, r.r * 0.85, Math.PI, 0); ctx.fill();
      ctx.fillStyle = shade(r.color, -0.25);
      for (let i = 0; i < 5; i++) {
        const a = Math.PI + i * Math.PI / 4;
        ctx.beginPath(); ctx.moveTo(r.x, r.y - 16);
        ctx.lineTo(r.x + Math.cos(a) * r.r * 0.85, r.y - 16 + Math.sin(a) * r.r * 0.85); ctx.stroke();
      }
      ctx.fillStyle = '#fff';
      for (let i = 0; i < 5; i++) {
        const a = Math.PI + i * Math.PI / 4 + 0.3;
        ctx.beginPath(); ctx.arc(r.x + Math.cos(a) * r.r * 0.6, r.y - 16 + Math.sin(a) * r.r * 0.6, 3.5, 0, 7); ctx.fill();
      }
      // horses
      for (let i = 0; i < r.cap; i++) {
        const a = st.time * (r.boostT > 0 ? 1.6 : 0.7) + i * (Math.PI * 2 / r.cap);
        const hx = r.x + Math.cos(a) * r.r * 0.55, hy = r.y - 2 + Math.sin(a) * r.r * 0.3;
        ctx.fillStyle = ['#fff', '#ffd54f', '#90caf9'][i % 3];
        ctx.beginPath(); ctx.ellipse(hx, hy, 8, 5, 0, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.arc(hx + 7, hy - 3, 3.5, 0, 7); ctx.fill();
        ctx.strokeStyle = '#8d6e63'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(hx, hy + 4); ctx.lineTo(hx, r.y - 4); ctx.stroke();
      }
      ctx.fillStyle = '#5d4037'; ctx.beginPath(); ctx.arc(r.x, r.y - 16, 5, 0, 7); ctx.fill();
    } else if (r.id === 'coaster') {
      // looping track + cart
      ctx.strokeStyle = '#78909c'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.ellipse(r.x, r.y - 14, r.r * 0.95, r.r * 0.6, 0, 0, 7); ctx.stroke();
      ctx.strokeStyle = '#546e7a'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(r.x, r.y - 14, r.r * 0.95, r.r * 0.6, 0, 0, 7); ctx.stroke();
      // supports
      ctx.strokeStyle = '#546e7a'; ctx.lineWidth = 4;
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        ctx.beginPath(); ctx.moveTo(r.x + Math.cos(a) * r.r * 0.95, r.y - 14 + Math.sin(a) * r.r * 0.6);
        ctx.lineTo(r.x + Math.cos(a) * r.r * 0.7, r.y + r.r * 0.5); ctx.stroke();
      }
      // cart
      const ca = st.time * (r.boostT > 0 ? 2.4 : 1.1);
      const cx = r.x + Math.cos(ca) * r.r * 0.95, cy = r.y - 14 + Math.sin(ca) * r.r * 0.6;
      ctx.fillStyle = r.color;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(cx - 10, cy - 8, 20, 10, 4) : ctx.rect(cx - 10, cy - 8, 20, 10); ctx.fill();
      ctx.strokeStyle = '#263238'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#ffd54f'; ctx.beginPath(); ctx.arc(cx - 6, cy - 10, 3, 0, 7); ctx.arc(cx + 6, cy - 10, 3, 0, 7); ctx.fill();
    } else { // teacups
      ctx.fillStyle = '#8d6e63'; ctx.fillRect(r.x - 4, r.y - 8, 8, r.r * 0.7);
      const spin = st.time * (r.boostT > 0 ? 3.5 : 1.4);
      for (let i = 0; i < r.cap; i++) {
        const a = spin + i * Math.PI * 2 / r.cap;
        const tx = r.x + Math.cos(a) * r.r * 0.6, ty = r.y + Math.sin(a) * r.r * 0.35;
        ctx.fillStyle = ['#ec407a', '#42a5f5', '#66bb6a', '#ffd54f'][i % 4];
        ctx.beginPath(); ctx.ellipse(tx, ty, 11, 7, 0, 0, 7); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.ellipse(tx, ty - 2, 7, 3.5, 0, Math.PI, 0); ctx.stroke();
      }
      ctx.fillStyle = r.color; ctx.beginPath(); ctx.arc(r.x, r.y - 6, 6, 0, 7); ctx.fill();
    }
    ctx.restore();

    // riders count + name + boost
    ctx.fillStyle = '#fff'; ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 3;
    const label = `${r.riders.length}/${r.cap}`;
    const ly = r.id === 'ferris' ? r.y + r.r * 0.85 : r.y + r.r * 0.75;
    ctx.strokeText(label, r.x, ly); ctx.fillText(label, r.x, ly);
    ctx.font = '9px monospace';
    ctx.strokeText(r.name, r.x, ly + 12); ctx.fillText(r.name, r.x, ly + 12);
    if (r.boostT > 0) {
      FX.glow(ctx, r.x + r.r + 6, r.y - r.r, 14, '#ffd54f', 0.7);
      ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 14px monospace';
      ctx.fillText('⚡', r.x + r.r + 6, r.y - r.r + 5);
    }
    // boost cooldown bar
    if (r.boostCd > 0) {
      ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(r.x - 22, ly + 16, 44, 4);
      ctx.fillStyle = '#ffd54f'; ctx.fillRect(r.x - 22, ly + 16, 44 * (1 - r.boostCd / 8), 4);
    }
  }

  // ---------- guests ----------
  function guest(ctx, g, st) {
    const bob = g.state === 'riding' ? Math.sin(st.time * 10 + g.spin) * 3 : Math.sin(st.time * 6 + g.spin) * 1.5;
    const gx = g.state === 'riding' ? g.ride.x + Math.cos(g.spin) * 18 : g.x;
    const gy = g.state === 'riding' ? g.ride.y + Math.sin(g.spin) * 14 - 6 : g.y + bob;
    // shadow
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath(); ctx.ellipse(gx, gy + 7, 6, 2.5, 0, 0, 7); ctx.fill();
    // body
    ctx.fillStyle = g.color; ctx.beginPath(); ctx.arc(gx, gy, 7, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 1; ctx.stroke();
    // head
    ctx.fillStyle = '#f0c8a0'; ctx.beginPath(); ctx.arc(gx, gy - 6, 4.5, 0, 7); ctx.fill();
    // hair
    ctx.fillStyle = ['#4a2c14', '#222', '#8a5a2a', '#c05a8a'][(g.spin | 0) % 4];
    ctx.beginPath(); ctx.arc(gx, gy - 8, 4, Math.PI, 0); ctx.fill();
    // eyes
    ctx.fillStyle = '#263238';
    ctx.beginPath(); ctx.arc(gx - 1.5, gy - 6, 0.9, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(gx + 1.5, gy - 6, 0.9, 0, 7); ctx.fill();
    // balloon on string if happy
    if (g.balloon) {
      const sway = Math.sin(T * 3 + g.spin) * 3;
      const bx = gx + sway, by = gy - 26 - Math.sin(T * 2 + g.spin) * 3;
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(gx, gy - 8); ctx.quadraticCurveTo(gx + sway * 0.5, gy - 17, bx, by + 8); ctx.stroke();
      FX.glow(ctx, bx, by, 10, '#ff8a80', 0.5);
      ctx.fillStyle = '#ff8a80';
      ctx.beginPath(); ctx.ellipse(bx, by, 6, 7.5, 0, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.beginPath(); ctx.ellipse(bx - 2, by - 2.5, 2, 3, -0.4, 0, 7); ctx.fill();
    }
    // patience indicator
    if (g.state !== 'leave' && g.patience < 14) {
      ctx.fillStyle = g.patience < 7 ? '#ef5350' : '#ffd54f';
      ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center';
      ctx.fillText('!', gx, gy - 14);
    }
    if (g.angry) {
      ctx.fillStyle = '#ef5350'; ctx.font = 'bold 10px monospace';
      ctx.fillText('💢', gx, gy - 14);
    }
  }

  function draw(s, dt) {
    scenery(dt);
    const st = s.s; if (!st) return;
    ctx.save();
    const shx = st.shake ? (Math.random() - 0.5) * st.shake : 0;
    ctx.translate(shx, 0);
    // entrance path arrow
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    for (let i = 0; i < 3; i++) {
      const ax = 95 + i * 14, ay = H - 60 + i * 8;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax - 6, ay + 8); ctx.lineTo(ax + 6, ay + 8); ctx.closePath(); ctx.fill();
    }
    for (const r of st.rides) ride(ctx, r, st);
    for (const g of st.guests) guest(ctx, g, st);
    for (const pt of st.parts) {
      ctx.globalAlpha = Math.max(0, pt.t * 2); ctx.fillStyle = pt.color;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r || 2, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1; ctx.restore();
    hud(s);
    if (s.msg && s.msgT > 0) {
      FX.panel(ctx, W / 2 - 200, H - 44, 400, 28, { radius: 8, fill: 'rgba(20,30,15,0.9)', border: '#ffd54f' });
      ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 12px monospace'; ctx.textAlign = 'center';
      ctx.fillText(s.msg, W / 2, H - 25);
    }
    FX.vignette(ctx, W, H, 0.3);
  }

  function hud(s) {
    const st = s.s;
    FX.panel(ctx, 8, 6, W - 16, 34, { radius: 10, fill: 'rgba(24,40,18,0.9)', border: 'rgba(255,213,79,0.3)' });
    ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 13px monospace'; ctx.textAlign = 'left';
    ctx.fillText(`BALLOON PARK MANAGER  ·  DAY ${Math.ceil(st.dayT)}s`, 16, 20);
    ctx.fillStyle = '#81c784';
    ctx.fillText(`$${st.revenue}/$${D.REVENUE_TARGET}`, 16, 33);
    ctx.textAlign = 'center'; ctx.fillStyle = '#dcedc8'; ctx.font = '11px monospace';
    ctx.fillText(`${st.guests.length} guests · ${st.happy} happy · ${st.angry} angry`, W / 2, 20);
    // revenue progress
    const bw = 160, bx = W / 2 - bw / 2;
    FX.bar(ctx, bx, 26, bw, 6, st.revenue / D.REVENUE_TARGET, { fg: '#81c784', fg2: '#aed581', bg: 'rgba(0,0,0,0.4)' });
    ctx.textAlign = 'right'; ctx.fillStyle = '#ff8a80'; ctx.font = '12px monospace';
    ctx.fillText(`🎈 ${st.balloons}`, W - 14, 22);
    ctx.fillStyle = '#a5d6a7'; ctx.font = '10px monospace';
    ctx.fillText('click ride=boost · click guest=🎈', W - 14, 33);
  }

  return { init, draw };
})();
if (typeof module !== 'undefined') module.exports = RENDER;
