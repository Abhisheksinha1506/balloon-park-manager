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
    RENDER.title();
  }
  function overlay(t, sub, color) {
    RENDER.overlay(t, sub, color);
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
