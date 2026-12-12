'use strict';
// (identical size 5,861,376 bytes, different CRC32, ~2008) —
// near-identical revision/region variants. "amusement-park-themed
// collection of mini-games or a management sim" per docs; genre
const DATA = (() => {
  const WORLD = { w: 640, h: 400 };
  const DAY_LEN = 150;          // seconds of park operation
  const REVENUE_TARGET = 260;
  const RIDES = [
    { id: 'carousel', name: 'Carousel', x: 150, y: 110, cap: 4, cycle: 6,  income: 3, color: '#ec407a', r: 34 },
    { id: 'ferris',   name: 'Ferris Wheel', x: 490, y: 100, cap: 6, cycle: 9, income: 5, color: '#ab47bc', r: 40 },
    { id: 'coaster',  name: 'Coaster', x: 320, y: 210, cap: 8, cycle: 12, income: 8, color: '#42a5f5', r: 44 },
    { id: 'teacups',  name: 'Tea Cups', x: 160, y: 290, cap: 3, cycle: 4,  income: 2, color: '#66bb6a', r: 28 },
  ];
  const GUEST = {
    speed: 55, patience: 40, // seconds before leaving unhappy
    colors: ['#ffcc80', '#90caf9', '#a5d6a7', '#f48fb1', '#fff59d', '#ce93d8'],
    spawnEvery: [2.5, 5],    // random interval range
    maxGuests: 26,
  };
  return { WORLD, DAY_LEN, REVENUE_TARGET, RIDES, GUEST };
})();
if (typeof module !== 'undefined') module.exports = DATA;
