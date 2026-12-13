'use strict';
(function () {
  const cv = document.getElementById('game');
  RENDER.init(cv);
  const s = SIM.create();
  const W = DATA.WORLD.w, H = DATA.WORLD.h;
  const inp = { clickX: null, clickY: null };
  function toGame(e) {
    const r = cv.getBoundingClientRect();
    return [(e.clientX - r.left) * (W / r.width), (e.clientY - r.top) * (H / r.height)];
  }
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Enter' && (s.phase === 'title' || s.phase === 'win' || s.phase === 'lose')) SIM.start(s);
  });
  cv.addEventListener('click', (e) => { const [x, y] = toGame(e); inp.clickX = x; inp.clickY = y; });
  function title() {
    const ctx = cv.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#7ec8f0'); g.addColorStop(0.7, '#b8e0f5'); g.addColorStop(1, '#8bc34a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // bunting + balloons deco
    ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(30, 36); ctx.quadraticCurveTo(W / 2, 88, W - 30, 36); ctx.stroke();
    const fc = ['#ec407a', '#42a5f5', '#ffd54f', '#66bb6a', '#ab47bc'];
    for (let i = 0; i < 12; i++) {
      const t = i / 11, x = 30 + t * (W - 60), y = 36 + Math.sin(t * Math.PI) * 44;
      ctx.fillStyle = fc[i % 5];
      ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.lineTo(x + 6, y); ctx.lineTo(x, y + 11); ctx.closePath(); ctx.fill();
    }
    for (let i = 0; i < 5; i++) {
      const bx = 60 + i * (W - 120) / 4, by = 60 + (i % 2) * 30;
      ctx.fillStyle = fc[i % 5];
      ctx.beginPath(); ctx.ellipse(bx, by, 12, 15, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.moveTo(bx, by + 15); ctx.lineTo(bx + 4, by + 40); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(20,35,15,0.88)'; ctx.fillRect(0, H / 2 - 128, W, 256);
    ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 2; ctx.strokeRect(6, H / 2 - 122, W - 12, 244);
    ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 34px "Trebuchet MS",sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('BALLOON PARK MANAGER', W / 2, H / 2 - 66);
    ctx.fillStyle = '#ec407a'; ctx.font = 'bold 14px "Trebuchet MS",sans-serif';
    ctx.fillText('Keep them smiling until closing time', W / 2, H / 2 - 40);
    ctx.fillStyle = '#eceff1'; ctx.font = '12px "Trebuchet MS",sans-serif';
    ['run the park for one day — guests ride, you earn', 'click a ride to BOOST it (faster cycle)', 'click a guest to give a 🎈 (+patience, +$1, 3 total)', `reach $${DATA.REVENUE_TARGET} before closing`, 'ENTER start'].forEach((l, i) => ctx.fillText(l, W / 2, H / 2 + 2 + i * 26));
  }
  function overlay(t, sub, color) {
    const ctx = cv.getContext('2d');
    ctx.fillStyle = 'rgba(15,28,12,0.92)';
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(130, 128, 380, 150, 14) : ctx.rect(130, 128, 380, 150); ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = color; ctx.font = 'bold 26px "Trebuchet MS",sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(t, W / 2, 190); ctx.fillStyle = '#eceff1'; ctx.font = '14px "Trebuchet MS",sans-serif';
    ctx.fillText(sub, W / 2, 222); ctx.fillStyle = '#ffd54f'; ctx.font = '12px "Trebuchet MS",sans-serif';
    ctx.fillText('ENTER', W / 2, 258);
  }
  let last = performance.now();
  function frame(now) {
    const dt = (now - last) / 1000; last = now;
    if (s.phase === 'title') title();
    else {
      SIM.step(s, inp, dt); RENDER.draw(s, dt);
      if (s.phase === 'win') overlay('PARK SUCCESS!', `Revenue $${s.s.revenue} — ${s.s.happy} happy guests`, '#66bb6a');
      if (s.phase === 'lose') overlay('PARK CLOSED', `Revenue $${s.s.revenue} — target $${DATA.REVENUE_TARGET}`, '#ef5350');
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
