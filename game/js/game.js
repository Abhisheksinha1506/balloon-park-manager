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
    ctx.fillStyle = '#7cb342'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(20,35,15,0.85)'; ctx.fillRect(0, H / 2 - 120, W, 240);
    ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 36px monospace'; ctx.textAlign = 'center';
    ctx.fillText('BALLOON PARK MANAGER', W / 2, H / 2 - 60);
    ctx.fillStyle = '#ec407a'; ctx.font = 'bold 14px monospace';
    ctx.fillText('Keep them smiling until closing time', W / 2, H / 2 - 34);
    ctx.fillStyle = '#eceff1'; ctx.font = '12px monospace';
    ['run the park for one day — guests ride, you earn', 'click a ride to BOOST it (faster cycle)', 'click a guest to give a 🎈 (+patience, +$1, 3 total)', `reach $${DATA.REVENUE_TARGET} before closing`, 'ENTER start'].forEach((l, i) => ctx.fillText(l, W / 2, H / 2 + 10 + i * 26));
  }
  function overlay(t, sub, color) {
    const ctx = cv.getContext('2d');
    ctx.fillStyle = 'rgba(20,35,15,0.85)'; ctx.fillRect(140, 140, 360, 140);
    ctx.fillStyle = color; ctx.font = 'bold 26px monospace'; ctx.textAlign = 'center';
    ctx.fillText(t, W / 2, 195); ctx.fillStyle = '#eceff1'; ctx.font = '14px monospace';
    ctx.fillText(sub, W / 2, 228); ctx.fillStyle = '#ffd54f'; ctx.font = '12px monospace';
    ctx.fillText('ENTER', W / 2, 262);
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
