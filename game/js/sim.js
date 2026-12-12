'use strict';
const SIM = (() => {
  const D = DATA, W = D.WORLD;
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const TAU = Math.PI * 2;

  function create() { return { phase: 'title', score: 0, msg: '', msgT: 0 }; }
  function toast(s, m) { s.msg = m; s.msgT = 2; }

  function start(s) {
    s.s = {
      time: 0, dayT: D.DAY_LEN, revenue: 0, happy: 0, angry: 0, balloons: 3,
      guests: [], spawnT: 1.5, rides: D.RIDES.map(r => ({ ...r, riders: [], cycleT: rand(0, 3), boostT: 0, total: 0 })),
      parts: [], shake: 0,
    };
    s.phase = 'play';
    toast(s, 'OPENING DAY!');
  }
  function burst(s, x, y, color, n) {
    for (let i = 0; i < n; i++) s.s.parts.push({ x, y, vx: rand(-70, 70), vy: rand(-120, -20), t: rand(0.4, 0.8), color });
  }

  function spawnGuest(s) {
    const st = s.s;
    if (st.guests.length >= D.GUEST.maxGuests) return;
    const ride = st.rides[Math.floor(rand(0, st.rides.length))];
    const a = rand(0, TAU);
    st.guests.push({
      x: 40 + rand(0, 60), y: W.h - 30, tx: ride.x + rand(-20, 20), ty: ride.y + ride.r + 18,
      state: 'toRide', ride, patience: D.GUEST.patience, color: D.GUEST.colors[Math.floor(rand(0, D.GUEST.colors.length))],
      bubble: 0, onRide: false, spin: rand(0, TAU),
    });
  }

  function rideQueueLen(ride) { return ride.riders.length; }

  function updateGuests(s, dt) {
    const st = s.s;
    for (const g of st.guests) {
      if (g.state === 'leave') {
        g.x += (40 - g.x) * dt * 2; g.y -= 0; // walk to gate
        if (g.x < 50) g.gone = true;
        continue;
      }
      g.patience -= dt;
      if (g.patience <= 0) { g.state = 'leave'; g.angry = true; st.angry++; continue; }
      const dx = g.tx - g.x, dy = g.ty - g.y, d = Math.hypot(dx, dy);
      if (g.state === 'toRide') {
        if (d > 6) { g.x += (dx / d) * D.GUEST.speed * dt; g.y += (dy / d) * D.GUEST.speed * dt; g.spin += dt * 8; }
        else {
          // arrive at ride queue — board if cycle ready-ish, else wait
          const r = g.ride;
          if (r.riders.length < r.cap) {
            r.riders.push(g); g.state = 'riding'; g.onRide = true;
          } else { g.state = 'wait'; g.waitT = 0; }
        }
      } else if (g.state === 'wait') {
        // shuffle in queue near ride
        g.waitT = (g.waitT || 0) + dt;
        const slot = r2slot(g.ride, st.guests.indexOf(g));
        const sx = g.ride.x + slot.x, sy = g.ride.y + g.ride.r + 14 + slot.y;
        const wdx = sx - g.x, wdy = sy - g.y, wd = Math.hypot(wdx, wdy);
        if (wd > 4) { g.x += (wdx / wd) * D.GUEST.speed * 0.6 * dt; g.y += (wdy / wd) * D.GUEST.speed * 0.6 * dt; }
        const r = g.ride;
        if (r.riders.length < r.cap) { r.riders.push(g); g.state = 'riding'; g.onRide = true; }
      }
    }
    st.guests = st.guests.filter(g => !g.gone);
  }
  function r2slot(ride, i) {
    const a = (i * 2.4) % TAU, rr = 20 + (i % 3) * 12;
    return { x: Math.cos(a) * rr, y: Math.sin(a) * rr * 0.5 };
  }

  function updateRides(s, dt) {
    const st = s.s;
    for (const r of st.rides) {
      if (r.boostT > 0) r.boostT -= dt;
      if (r.riders.length === 0) { r.cycleT = Math.min(r.cycleT + dt * 0.5, r.cycle); continue; }
      // ride runs its cycle with riders aboard
      r.cycleT += dt * (r.boostT > 0 ? 2.2 : 1);
      if (r.cycleT >= r.cycle) {
        // unload: riders pay and leave happy
        const pay = r.income * r.riders.length * (r.boostT > 0 ? 1 : 1);
        st.revenue += pay; r.total += r.riders.length; st.happy += r.riders.length;
        burst(s, r.x, r.y - r.r, '#ffd54f', 10);
        toast(s, `${r.name.toUpperCase()} +${pay}`);
        for (const g of r.riders) {
          g.state = 'leave'; g.onRide = false; g.ride = null;
          g.tx = 40; g.ty = W.h - 30; g.patience = D.GUEST.patience;
        }
        r.riders = [];
        r.cycleT = 0;
      }
    }
  }

  function update(s, inp, dt) {
    const st = s.s;
    st.time += dt; st.dayT -= dt;
    // spawning
    st.spawnT -= dt;
    if (st.spawnT <= 0) {
      st.spawnT = rand(D.GUEST.spawnEvery[0], D.GUEST.spawnEvery[1]) * (st.dayT < 30 ? 0.6 : 1);
      spawnGuest(s);
    }
    updateGuests(s, dt); updateRides(s, dt);
    // player actions: click ride = boost (costs nothing but cooldown via boostT), click guest = balloon
    if (inp.clickX != null) {
      const cx = inp.clickX, cy = inp.clickY;
      let hit = false;
      for (const r of st.rides) {
        if (Math.hypot(cx - r.x, cy - r.y) < r.r + 10 && r.boostT <= 0) {
          r.boostT = 4; hit = true; burst(s, r.x, r.y, r.color, 12); toast(s, `${r.name} BOOSTED!`); break;
        }
      }
      if (!hit) {
        for (const g of st.guests) {
          if (g.state !== 'leave' && Math.hypot(cx - g.x, cy - g.y) < 16) {
            if (st.balloons > 0) { st.balloons--; g.patience += 15; st.revenue += 1; burst(s, g.x, g.y - 10, '#f48fb1', 6); toast(s, 'BALLOON! +patience'); }
            else toast(s, 'OUT OF BALLOONS');
            hit = true; break;
          }
        }
      }
      inp.clickX = null;
    }
    // end of day
    if (st.dayT <= 0) {
      // guests leave
      for (const g of st.guests) { g.state = 'leave'; }
      if (st.guests.every(g => g.state === 'leave' || g.gone)) {
        st.guests = st.guests.filter(g => !g.gone);
        if (st.revenue >= D.REVENUE_TARGET) { s.phase = 'win'; toast(s, `PARK SUCCESS! $${st.revenue}`); s.msgT = 999; }
        else { s.phase = 'lose'; toast(s, `PARK CLOSED — $${st.revenue} < $${D.REVENUE_TARGET}`); s.msgT = 999; }
      }
    }
    for (const pt of st.parts) { pt.t -= dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; }
    st.parts = st.parts.filter(p => p.t > 0);
    if (s.msgT > 0 && s.msgT < 900) s.msgT -= dt;
    if (st.shake > 0) st.shake = Math.max(0, st.shake - dt * 20);
  }

  function step(s, inp, dt) {
    dt = Math.min(dt, 0.05);
    if (!s.s) return;
    if (s.phase === 'title') return;
    if (['win', 'lose'].includes(s.phase)) {
      for (const pt of s.s.parts) { pt.t -= dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; }
      s.s.parts = s.s.parts.filter(p => p.t > 0);
      if (s.msgT > 0 && s.msgT < 900) s.msgT -= dt;
      return;
    }
    update(s, inp, dt);
  }
  return { create, start, step };
})();
if (typeof module !== 'undefined') module.exports = SIM;
