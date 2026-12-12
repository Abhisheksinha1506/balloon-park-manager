# Balloon Park Manager

![Concept art: Ferris wheel, coaster, carousel and tea cups glitter at dusk as guests stroll in with balloons.](docs/concept-art.svg)

Run an amusement park for a day: boost rides, hand out balloons and hit the income target.

> Inspired by an older game. It is not affiliated with or endorsed by that game's creators or rights holders.

**Play it:** https://balloon-park-manager.vercel.app

## Features

- **Park management sim** — guests spawn at the entrance, choose
  a ride, queue, ride, pay, and leave; you work the floor.
- **Four attractions** — carousel, ferris wheel, coaster, and
  tea cups, each with its own capacity, cycle time, and income.
- **Ride boosting** — click any ride to temporarily double its
  cycle speed, with a four-second cooldown per ride.
- **Balloons** — click a guest to give a balloon: restores
  patience, earns a dollar, and only three are available per day.
- **Patience system** — guests grow impatient and leave angry,
  tracked in the HUD alongside happy and angry counts.
- **Day timer** — 150 seconds of park operation ending at closing.
- **Win/lose** — reach the $260 revenue target by closing time
  to win; fall short and the park closes in the red.

## How to Play / Controls

- **Mouse click on a ride** — boost that ride's cycle
- **Mouse click on a guest** — give a balloon (3 per day)
- **ENTER** — start or restart

## Getting Started

Open `game/index.html` in a modern browser — no build step, no
dependencies. The simulation is DOM-free:
`node game/tests/smoke.js` runs a full simulated day plus
mechanic checks headlessly.

## Game Content

The park layout places the carousel and tea cups on the left,
the coaster in the center, and the ferris wheel on the right,
with paths and bunting connecting them to the entrance gate.
Guests pick rides at random — managing queues by boosting busy
rides and ballooning impatient guests is the core skill. Ride
income scales with riders aboard, so keeping attractions cycling
is what fills the till before closing.

## Project Structure

```
game/
  index.html        — canvas shell
  js/data.js        — world, rides, guest, day spec
  js/sim.js         — guests, rides, economy, patience, win/lose
  js/render.js      — park renderer, guests, HUD
  js/game.js        — mouse input, menus
  tests/smoke.js    — 13-check headless suite
docs/               — build plan, known issues, playtest notes
wiki/               — design documentation pages
```

## Roadmap / Known Issues

One more mechanical detail: guests who time out mid-queue count
as angry in the closing stats, so ballooning the right guest at
the right moment is worth more than blanket clicking — each
balloon also pays a dollar, funding the revenue goal directly.

A balance note from testing: ride cycles only count down while
riders are aboard, so empty attractions slowly recharge toward a
full cycle — this keeps queues meaningful without stalling the
park. Boosting is deliberately free but cooldown-limited, making
it a timing tool rather than an economy sink.

The A/B build difference is undetermined. Guests choose rides randomly rather than by appeal. There is no ride construction or upgrade path — the park is fixed. Future work could add attraction building, guest preferences, weather events, and a second day or park expansion.

## Credits

- Code, art and text in this repository: the project author, with AI assistance.

## License

MIT, see [LICENSE](LICENSE). It covers this project's own code, art and text.
