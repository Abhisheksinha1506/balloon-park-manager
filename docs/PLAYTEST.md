# Playtest notes

smoke.js: 13 checks — title/start, 4 rides, guest spawn, timer,
guest movement, ride boost click, balloon patience, full-day
win/lose, revenue, happy count, angry tracking. 13/13 pass.
Bug fixed: guests could never board (cycleT<=0.5 gate vs empty-
ride charge-up deadlock) — boarding now capacity-only.
