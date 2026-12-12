'use strict';
const RENDER = (() => {
  const D = DATA, W = D.WORLD.w, H = D.WORLD.h;
  let ctx;
  function init(cv) { ctx = cv.getContext('2d'); }
  let scroll = 0;
  function ground(dt) {
    scroll += dt * 30;
    // grass
    ctx.fillStyle = '#7cb342'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#8bc34a';
    for (let i = 0; i < 30; i++) {
      const x = (i * 67 + scroll * 0.4) % W, y = 40 + ((i * 91) % (H - 80));
      ctx.beginPath(); ctx.ellipse(x, y, 16, 7, i, 0, 7); ctx.fill();
    }
    // paths
    ctx.strokeStyle = '#d7ccc8'; ctx.lineWidth = 22; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(60, H - 20); ctx.quadraticCurveTo(200, 300, 320, 210); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(320, 210); ctx.quadraticCurveTo(450, 160, 560, 90); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(320, 210); ctx.lineTo(160, 290); ctx.stroke();
    // bunting flags
    ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(40, 30); ctx.quadraticCurveTo(W / 2, 70, W - 40, 30); ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const t = i / 11, x = 40 + t * (W - 80), y = 30 + Math.sin(t * Math.PI) * 40 * 0.9;
      ctx.fillStyle = ['#ec407a', '#42a5f5', '#ffd54f', '#66bb6a'][i % 4];
      ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.lineTo(x + 6, y); ctx.lineTo(x, y + 12); ctx.closePath(); ctx.fill();
    }
    // entrance gate
    ctx.fillStyle = '#8d6e63'; ctx.fillRect(30, H - 90, 14, 70); ctx.fillRect(70, H - 90, 14, 70);
    ctx.fillStyle = '#ec407a'; ctx.fillRect(30, H - 92, 54, 10);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 8px monospace'; ctx.textAlign = 'center';
    ctx.fillText('BALLOON PARK MANAGER', 57, H - 84);
  }
  function draw(s, dt) {
    ground(dt);
    const st = s.s; if (!st) return;
    const shx = st.shake ? (Math.random() - 0.5) * st.shake : 0;
    ctx.save(); ctx.translate(shx, 0);
    // rides
    for (const r of st.rides) {
      ctx.fillStyle = 'rgba(0,0,0,0.15)';
      ctx.beginPath(); ctx.ellipse(r.x, r.y + r.r * 0.7, r.r, r.r * 0.35, 0, 0, 7); ctx.fill();
      ctx.fillStyle = r.color;
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, 7); ctx.fill();
      ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 2; ctx.stroke();
      // spinning top
      ctx.save(); ctx.translate(r.x, r.y); ctx.rotate(st.time * (r.boostT > 0 ? 4 : 1.5));
      ctx.fillStyle = '#fff';
      for (let i = 0; i < 6; i++) { ctx.rotate(Math.PI / 3); ctx.fillRect(-3, -r.r * 0.7, 6, r.r * 0.4); }
      ctx.restore();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(r.x, r.y, 8, 0, 7); ctx.fill();
      // queue count
      ctx.fillStyle = '#fff'; ctx.font = 'bold 10px monospace'; ctx.textAlign = 'center';
      ctx.fillText(`${r.riders.length}/${r.cap}`, r.x, r.y - r.r - 6);
      if (r.boostT > 0) { ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 12px monospace'; ctx.fillText('⚡', r.x + r.r + 8, r.y - r.r); }
      ctx.fillStyle = '#37474f'; ctx.font = '9px monospace';
      ctx.fillText(r.name, r.x, r.y + r.r + 14);
    }
    // guests
    for (const g of st.guests) {
      const bob = g.state === 'riding' ? Math.sin(st.time * 10 + g.spin) * 3 : Math.sin(st.time * 6 + g.spin) * 1.5;
      const gx = g.state === 'riding' ? g.ride.x + Math.cos(g.spin) * 18 : g.x;
      const gy = g.state === 'riding' ? g.ride.y + Math.sin(g.spin) * 14 - 6 : g.y + bob;
      ctx.fillStyle = g.color;
      ctx.beginPath(); ctx.arc(gx, gy, 7, 0, 7); ctx.fill();
      ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 1; ctx.stroke();
      // face direction
      ctx.fillStyle = '#3e2723';
      ctx.beginPath(); ctx.arc(gx + 2, gy - 1, 1.2, 0, 7); ctx.fill();
      // patience bubble
      if (g.state !== 'leave' && g.patience < 12) {
        ctx.fillStyle = g.patience < 6 ? '#ef5350' : '#ffd54f';
        ctx.font = 'bold 10px monospace'; ctx.textAlign = 'center';
        ctx.fillText('!', gx, gy - 12);
      }
    }
    for (const pt of st.parts) {
      ctx.globalAlpha = Math.max(0, pt.t * 2); ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x - 1.5, pt.y - 1.5, 3, 3);
    }
    ctx.globalAlpha = 1; ctx.restore();
    hud(s);
    if (s.msg && s.msgT > 0) {
      ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(0, H - 36, W, 26);
      ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 13px monospace'; ctx.textAlign = 'center';
      ctx.fillText(s.msg, W / 2, H - 18);
    }
  }
  function hud(s) {
    const st = s.s;
    ctx.fillStyle = 'rgba(20,30,15,0.88)'; ctx.fillRect(0, 0, W, 34);
    ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 14px monospace'; ctx.textAlign = 'left';
    ctx.fillText(`BALLOON PARK MANAGER  DAY ${Math.ceil(st.dayT)}s`, 10, 14);
    ctx.fillStyle = '#81c784'; ctx.fillText(`$${st.revenue}/$${D.REVENUE_TARGET}`, 10, 28);
    ctx.fillStyle = '#b0bec5'; ctx.font = '11px monospace'; ctx.textAlign = 'center';
    ctx.fillText(`${st.guests.length} guests · ${st.happy} happy · ${st.angry} angry`, W / 2, 21);
    ctx.fillStyle = '#f48fb1'; ctx.textAlign = 'right';
    ctx.fillText(`🎈 ${st.balloons}`, W - 10, 21);
  }
  return { init, draw };
})();
if (typeof module !== 'undefined') module.exports = RENDER;
