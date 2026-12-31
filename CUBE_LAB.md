# 🧊 Cube Lab

Web pages for Rubik's cube speedsolving, built on [cubing.js](https://js.cubing.net/cubing/)
(the open-source library the World Cube Association uses for its own scrambles).

| Page | For |
|---|---|
| ⏱ [`rubiks.html`](rubiks.html) **Timer & Notation** | Timing solves like at a competition, and learning to read cube notation |
| 📚 [`algorithms.html`](algorithms.html) **Alg Trainer** | Learning algorithms (2-Look, OLL, PLL, F2L, 2x2 Ortega, Roux) with a picture for every move, and practising recognition |
| 👆 [`fingertricks.html`](fingertricks.html) **Finger Tricks** | Which finger turns each move, triggers, and a timed "do it 6 times" challenge that shows your turns per second |
| ⬟ [`megaminx.html`](megaminx.html) **Megaminx Lab** | Megaminx moves (face turns and the WCA scramble moves) with a quiz, and a beginner method |
| 🔷 [`skewb.html`](skewb.html) **Skewb Lab** | Skewb moves and a "name that move" quiz, a 3-algorithm beginner method, and a coach that says what to do next |
| 📡 [`smartcube.html`](smartcube.html) **Smart Cube** | Bluetooth smart cubes (or a keyboard cube): automatic timing, CFOP splits, case recognition, replays |
| 🤖 [`solver.html`](solver.html) **Solver** | Scan a real cube with the camera (or paint it in) and get a ~20 move solution to follow |
| 🏆 [`trophies.html`](trophies.html) **Trophies** | XP, levels, achievements, world ranking against real WCA results, look up any competitor |

The home page (`index.html`) has a big button for each one, and every page shares the same menu at the top.
Kid-friendly instructions for every page, a glossary and troubleshooting are on the Help page (`help.html`);
each page links straight to its own section. If you change how a page works, update its Help section too.

## Running it

Run `python3 -m http.server 8000` and go to `http://localhost:8000/rubiks.html`, or host it (see
[Running the site](README.md#running-the-site)). Double-clicking a cube page doesn't work: browsers only load its
scripts, Bluetooth and the camera from `https://` or `localhost`.

The 3D cube, pictures, official scrambles and the solver load cubing.js from `cdn.cubing.net`, so you need
an internet connection. Offline, the timer still works with simpler random-move scrambles and the
Alg Trainer still lists every algorithm; the pages show a notice when this happens.

---

## ⏱ Timer & Notation (`rubiks.html`)

### Timer tab

- **Events:** 3x3, 2x2, 4x4, Pyraminx, Skewb, Megaminx. Each event keeps its own list of solves.
- **Scrambles:** random-state scrambles, the same kind used at WCA competitions, with a 2D or 3D
  picture of what the puzzle should look like after scrambling.
- **Starting and stopping:**
  - Hold **Space** (or hold a finger on the timer) until the time turns **green**, then let go to start.
  - Press any key (or tap anywhere) to stop.
  - Let go before it turns green and nothing happens, so you can't start by accident.
- **Why a time can feel slow to stop:** it's nearly all the reach from cube to key. In tests the app noticed the key
  within 1 ms (25 ms on a very slow computer). Put the keyboard right in front of you, or use a smart cube, which
  stops the clock on the last turn.
- **15-second inspection** (on by default), like the WCA rules:
  - Press once to start inspection. The countdown is shown in yellow.
  - Starting after 15 seconds adds **+2** automatically; after 17 seconds it's a **DNF**.
  - **Esc** cancels inspection.
- **Stats:** solve count, mean, best single, current **ao5** and **ao12**, and best ao5.
  - Averages work like at competitions: drop the best and worst time, average the rest.
  - More than one DNF makes the average a DNF.
- **Each solve** has **+2**, **DNF** and **✕** (delete) buttons. Hover over a solve to see its scramble.
- Solves are saved in the browser (`localStorage`), so they're per device and per browser.

### Notation tab

- **Try the moves:** 18 buttons (R, R', R2, L, U, D, F, B...) turn a 3D cube, with a guide
  to what each letter means. Drag the cube to look at the back.
- **Name that move!** The cube does one move and you pick which one it was. *Easy* uses R, U and F
  only; *Hard* uses every face. The best streak is saved.
- **Algorithm playground:** type any algorithm (or tap Sexy move, Sune, T-Perm, Checkerboard) and
  watch it play. Challenge: how many times do you repeat `R U R' U'` to get back to solved? (Answer: 6.)

---

## 📚 Alg Trainer (`algorithms.html`)

CFOP from beginner to full, plus a fast 2x2 method and a taste of Roux.

| Tab | What's in it |
|---|---|
| 🌱 **2-Look** | The beginner route: 16 algorithms in 4 steps (cross → top colour → corners → edges), with tips for recognising each case |
| 🟡 **OLL (57)** | Every OLL case, grouped by the shape on top (Dot, Cross, T, P, Fish, Knight move...) |
| 🔄 **PLL (21)** | Every PLL case, grouped as edges only, corners only, adjacent swap, G perms and diagonal swap |
| 🧩 **F2L (41)** | Every way a corner/edge pair can sit for the front-right slot, in 6 groups (easy inserts first). 3D pictures, last layer greyed out. The numbers are the page's own |
| 🟧 **2x2 Ortega** | 3 steps: one face (by feel), the opposite face (7 algorithms), PBL (6 algorithms, each card says where to hold the bars). PBL pictures are the unfolded cube so the bottom shows |
| 🅡 **Roux** | 6 steps: first block, second block (by feel, with 3D goal pictures), 2-look CMLL (the 7 OCLL cases, shared with 2-Look, plus 2 corner swaps), edge orientation (4 cases), left/right edges (by feel), last four edges (3 cases) |
| 🎯 **Drill** | Recognition practice, from any of the sets above |

### Step-by-step pictures

Tapping a card shows, under the 3D cube, one picture per move: the cube as it is before that move, an arrow showing
which way to turn (a "2" badge for half turns), and the move in words ("Right side up", "Top to the left").
The last picture is the finished case. They're drawn as SVG by `js/move-pictures.js` from the cube simulator,
so they still work when cubing.js can't load. Pieces that don't matter for the step are grey (the last layer in F2L,
the side stickers in OLL, the edges in CMLL).

### Cards

- Every case card shows a picture of the case, its algorithm and a status badge.
- **Tap the badge** to cycle: *Not started* → *Learning* → *Learned ✓*.
  - A case has one status everywhere; for example, T-Perm in 2-Look and in PLL is the same card.
  - Progress bars at the top count learned cases for 2-Look, OLL and PLL.
  - The OLL and PLL tabs can be filtered by status.
- **Tap the card** to watch the algorithm on a 3D cube and to get a setup sequence for a real cube
  (start solved, do the setup moves, and you're looking at that case).
- In the pictures the top colour is **white** (the library's default colours). The cases are
  identical with yellow on top.

### Drill

1. Pick what to practise: cases you're learning, learning + learned, the 2-Look set, all OLL or all PLL.
2. A random case appears, from a random angle. There's also a setup sequence if you want it on
   your real cube.
3. Work out which case it is, then **Show answer** to see the name and algorithm and watch it solve.
   Moves in brackets, like `(U')`, are just top-layer turns to line the case up.
4. Mark **I knew it** or **Not yet** to keep score.

### Where the algorithms come from

The algorithms are common speedcubing choices (mostly right-handed, no cube rotations). Each one was
checked with the cubing.js cube simulator, which confirmed that:

- it keeps the first two layers and centres solved;
- each **OLL** solves the case with that number (all 57 matched an independent algorithm set);
- each **PLL** solves the case with that name. For the one-way cycles (A, G and U perms), which the
  reference set named the other way round, we used other well-known algorithms for the same cases
  to confirm the standard names.

The 2-Look recognition tips (where to hold the line and L shapes, headlights on the left for T-Perm,
solved bar at the back for Ua/Ub) were checked the same way.

### F2L, Ortega and Roux: how they were checked

The algorithms live in `js/method-algs.js`. Run `node tools/check-method-algs.mjs` after changing any of them;
it uses the cube simulator to confirm that:

- each **F2L** algorithm solves its pair and leaves the cross and the other three slots alone, sits in the right
  group, and that the 41 together cover all 41 cases (each pair position up to a U turn) exactly once;
- each **2x2** top-face algorithm makes the top one colour and keeps the bottom face; each **PBL** algorithm's case
  really is the named top/bottom swap, with its bars where the card says, and it solves it;
- each **Roux** algorithm keeps both blocks; the corner swaps solve the corners (headlights on the left for the
  adjacent one); the edge-orientation cases have exactly the bad edges named and fix them; the last-edge cases solve the cube.

No algorithm uses a cube rotation, so every picture shows the cube the way you hold it.

### Changing an algorithm

Everyone has favourite algorithms. To swap one, edit `OLL_ALGS` or `PLL_ALGS` in `js/cube-algs.js`
(shared by the Alg Trainer and the Smart Cube page). The picture and animation are generated from the algorithm, so they
update automatically. Just make sure it solves the same case, or it will end up on the wrong card.

---

## 👆 Finger Tricks (`fingertricks.html`)

How to turn fast: one finger flick or wrist twist per move, without letting go.

- **Home grip**: thumbs on the front, index fingers on top, the other fingers behind.
- **Which finger for which move**: a card for each move (R, R', U, U', U2, L, L', F, F', D, D', M', M2) with a
  picture from `js/move-pictures.js` and the finger that does it.
- **Triggers**: sexy move, reverse sexy, sledgehammer, Sune, Anti-Sune and the left-hand sexy move, with the
  finger for each move.
- **The 6-times challenge**: every trigger brings a solved cube back to solved after exactly 6 goes (checked by
  `tools/check-method-algs.mjs`), so the cube tells you if a move slipped. Start/stop with the button or the
  space bar; it shows turns per second and keeps your best time for each trigger.
- **Tips**: slow and smooth, no regrips, push don't pull, look ahead, a good cube.

## 🔷 Skewb Lab (`skewb.html`)

- **Moves:** buttons for the 8 Skewb moves (R, L, U, B and primes, WCA notation) plus y / y' on a 3D Skewb,
  a guide to which corner each letter turns, and **Name that move!** (Easy: R and L; Hard: all four).
  The best streak is saved.
- **How to solve it:** a beginner method that keeps the white layer on top:
  1. White layer (intuitive).
  2. Twist the bottom corners with the **Sledgehammer** `R' B R B'` (at most twice).
  3. Centres: **Bottom Swap** `R' B R B' L' U R U'` for the yellow centre, then **Side Cycle**
     `R' L U L' U' B U B'` for the sides.
  Each algorithm plays on its own little Skewb.
- **Practise with a coach:** an official random-state scramble to put on a real Skewb, buttons to do moves and
  algorithms on the screen, and a coach that reads the screen Skewb and says the next step (which way to hold it
  and which algorithm). It can show the shortest white layer (never more than 7 moves) or do the next step for you.

How it was checked: the method rules live in `js/skewb-method.js`. They were run (in Node, with cubing.js) on every one of
the 2,160 positions that have the white layer done (540 positions × 4 ways of holding it). Every one is solved, in 6
algorithms or fewer. A full search of all 3,149,280 Skewb positions confirmed the white layer never needs more than 7 moves.

## ⬟ Megaminx Lab (`megaminx.html`)

- **Moves:** buttons for U, R, F, L, BL, BR (and primes) plus the WCA scramble moves R++, R--, D++, D--, U, U'
  on a 3D Megaminx, a guide to the face names, and **Name that move!** (Easy: U, R, F; Hard: all six top faces).
  The best streak is saved.
- **How to solve it:** a beginner method that builds on the 3x3:
  1. Star around the first face (intuitive).
  2. First-face corners with the **corner trick** `R' FR' R FR`.
  3. The middle rings by feel, with the **edge tricks** `U R U' R' U' F' U F` / `U' L' U L U F U' F'` and the corner trick.
  4. Last face: **Flip** `F R U R' U' F'`; **Sune** `R U R' U R U2' R'` / **Gap Sune** `R U2 R' U R U2 R'`;
     **Niklas** `R U2' L' U2 R' U2' L U2`; then the corner trick twice per twist.
  Each algorithm plays on its own Megaminx; the last-face ones grey out the pieces that don't matter.
- The Timer has a **Megaminx** event (official scrambles from cubing.js, or WCA-style R++/D++ lines offline).

How it was checked, with cubing.js's Megaminx in Node:
- Every algorithm's effect was read off piece by piece. The corner trick only swaps the front-right top corner with the
  one under it (and touches nothing else on top); six in a row is the identity. The edge tricks only touch the top face
  and the gap. The four last-face algorithms only touch the top face; Flip flips two edges; Sune and Gap Sune each
  cycle three edges (keeping the front + left, or the front + back-right ones); Niklas cycles three corners and keeps
  the two on the left.
- The holding rules for each last-face step were worked out by trying every case, and then the whole last face was
  followed rule by rule on 3,000 random last faces: all were solved (about 12 algorithms on average, 21 at most).
- R++ really leaves the left face alone and D++ the top face, as the page says.
- The middle rings aren't checked: like F2L, they're done by feel.

## 📡 Smart Cube (`smartcube.html`)

### Setting up a GAN cube

The page has these steps too, in the "🎁 Do this first" box. It's open until a GAN cube has connected once in that browser.

1. Use **Chrome or Edge** on a computer or Android phone. Windows is easiest: if the page has to ask for the cube's
   address, Windows can look it up, but a Mac can't.
2. Charge the cube, and close the GAN app on every phone and tablet nearby.
3. Open `chrome://flags/#enable-experimental-web-platform-features` (`edge://flags/...` in Edge), choose **Enabled**
   and press **Relaunch**. This lets the page read the cube's address. It doesn't help on Chromebooks or Linux.
4. Press **Connect GAN cube**, pick the name starting with **GAN**, and keep turning a side until the dot goes green.
   On a Mac, allow Bluetooth if asked (System Settings → Privacy & Security → Bluetooth).
5. Turn one side. If the cube on screen turns too, it's working.

If it won't connect, open **Connection report** on the page and press **Copy report**: it shows how far it got.

### Connecting

| Button | Works with |
|---|---|
| **Connect GAN cube** | GAN cubes using GAN's Gen2, Gen3 or Gen4 Bluetooth protocol (i Carry, i3, i4, 12 ui, 14 ui, 16 ui...), MoYu AI 2023, Monster Go 3Ai. Tested with recordings from a real GAN i4 and GAN 16 ui, but not yet with a cube in hand. |
| **Connect other smart cube** | GoCube, Rubik's Connected, Giiker, older GAN cubes. Uses cubing.js's Bluetooth support. |
| **Keyboard cube** (on unless a smart cube is connected) | No smart cube needed. Turn the cube with csTimer's keys (I/K = R/R', J/F = U/U', H/G = F/F', D/E = L/L', S/L = D/D', W/O = B/B', ; A = y y', T B = x x', P Q = z z') or tap the buttons. |

- **Browsers:** Bluetooth only works in **Chrome or Edge** on a computer or Android. iPhone and iPad
  browsers don't allow Bluetooth.
- **Syncing:** a GAN cube reports what it looks like when it connects, so the screen matches even if
  it's scrambled. Other cubes assume they're solved when they connect. If the screen and your cube ever
  disagree, solve the cube and press **My cube is solved now**.
- **The cube's address:** GAN cubes encrypt their messages using their own Bluetooth (MAC) address, which browsers
  hide. The page reads it from the cube's radio adverts if Chrome's *experimental web platform features* flag is on,
  otherwise it asks, and explains how to find it. It's remembered per cube.
- **Missed turns:** lost turns are fetched from the cube's own history. If one is gone for good, the screen is matched
  to the cube again, and the clock still stops (that solve has no replay).
- **Connection report:** the page keeps a log for fixing problems (model, protocol, lost turns), without the address.
- **No backend:** the browser talks straight to the cube, so nothing needs a server. The page must be on `https://` or `localhost`.

### A solve

1. Hold the cube white on top, green in front, and follow the scramble. Moves turn green as you do them. A wrong move shows **"Oops! Undo with: ..."**.
   Already scrambled some other way? Press **I scrambled it myself**.
2. When it's scrambled, the timer starts on your first turn and stops by itself when the cube is solved.
   Bluetooth delivers turns up to about 0.1s late, so the final time comes from the cube's own clock, corrected
   against the computer's (the same idea csTimer uses).
3. The page watches the cube during the solve and marks each CFOP step as it happens:
   - **Cross:** the first face to get a finished cross (any colour; colour-neutral cubers welcome).
   - **F2L:** the first two layers under that cross are done.
   - **OLL:** the last layer is all one colour on top.
   - **PLL:** solved.
4. You get time, moves and **TPS** (turns per second) for the whole solve and for each step, plus which
   **OLL and PLL case** you had (e.g. "OLL 27 · Sune", "T-Perm"), or **OLL skip! / PLL skip!** 🎉
5. **Replay** animates the whole solve and lists the moves step by step, like the solve reconstructions
   speedcubers post online. Tap any solve in the history to replay it.

## 🤖 Solver (`solver.html`)

- **📷 Scan with camera:** the page tells you which face to show and which colour goes on top, six times.
  - Colours are read by comparing each sticker with the centre stickers, then averaging each colour's
    stickers and matching again. That copes with coloured or uneven lighting (in tests with harsh fake
    lighting, about 94% of cubes were read perfectly; you can tap to fix the rest).
  - Cameras only work on `https://` pages or `localhost`.
- **🎨 Paint by hand:** tap stickers on the net to set colours.
- **🎲 Random cube:** try it without a cube.
- **Checks:** before solving it checks the cube is possible. It spots wrong colour counts, impossible
  pieces, a twisted corner, a flipped edge or two swapped pieces, and explains each one in plain words.
- **Solving:** uses **min2phase** (Chen Shuang's version of Kociemba's two-phase algorithm, via cubing.js).
  It usually finds 17-21 moves in well under a second.
- **Follow along:** step through the moves one at a time (buttons or ← →), with each move described in
  words ("Turn the right face counter-clockwise").
- **How does it work?** explains God's Number, the two-phase algorithm and pruning for kids.

## 🏆 Trophies (`trophies.html`)

- **Level and XP:** earned by timed solves, Smart Cube solves, algorithms learned, and achievements.
  Titles go from *Cube Rookie* to *Cube Legend*.
- **42 achievements:** Common, Rare, Epic and Legendary (Sub-30 Club, PLL Wizard, OLL skip, Jackpot for
  a full last-layer skip, and more). A pop-up appears on any page the moment one unlocks.
- **World ranking:** his best single and ao5 for each event compared with every official WCA competitor,
  e.g. "World rank about #80,954 of 281,083, faster than 71.2%". There's also a calculator for any
  time in 13 events.
- **Look up a cuber** by WCA ID (live): competitions, medals, records and personal bests with world ranks.
- **World Top 10** (live) for any event.

### Where the world data comes from

The World Cube Association publishes every official result. An open-source project,
[wca-rest-api](https://github.com/robiningelbrecht/wca-rest-api), turns that export into
JSON files and updates them daily.

- **Live parts** (look-up, top 10) read those files directly.
- **Ranking table** (`js/wca-ranks.js`): built on 2026-09-24 from a sample of about 43,000 competitors
  plus every event's top 1,000. Checked against real ranks, it's typically within 0.1%. To refresh it,
  re-run the same sampling (the build script lives outside this repo; ask Claude to regenerate it).

## Saved data

Everything is stored in the browser's `localStorage`. Nothing is sent anywhere.

| Key | What |
|---|---|
| `cubeLabSolves` | Timer solves, per event |
| `cubeLabBestStreak` | Best "Name that move!" streak |
| `cubeLabAlgStatus` | Not started / Learning / Learned for each case |
| `cubeLabSmartSolves` | Smart Cube solves (times, splits, cases, moves for replays) |
| `cubeLabGanAddresses` | The Bluetooth address of each GAN cube that has connected |
| `skewbBestStreak` | Best Skewb "Name that move!" streak |
| `megaminxBestStreak` | Best Megaminx "Name that move!" streak |
| `cubeLabFingerTrickBest` | Best 6-times challenge time and TPS for each Finger Tricks trigger |
| `cubeLabFlags` | Whether the Solver / camera scan / Skewb coach has been used (for achievements) |
| `cubeLabAchievementsSeen`, `cubeLabLevelSeen` | Which achievements and level have already had a pop-up |

Clearing site data or using a different browser/device starts fresh.

## Code layout

| File | What it does |
|---|---|
| `js/cube-engine.js` | A 54-sticker 3x3 simulator: moves (incl. slices, wide moves, rotations), CFOP step checks, OLL/PLL recognition, sticker → piece conversion for the solver. Tested against cubing.js on 300 random scrambles. |
| `js/cube-algs.js` | The OLL and PLL algorithms and groups |
| `js/method-algs.js` | The F2L, 2x2 Ortega and Roux algorithms and the Finger Tricks triggers (checked by `tools/check-method-algs.mjs`) |
| `js/move-pictures.js` | The step-by-step pictures: an SVG cube per move, with arrows and the move in words |
| `js/cube-scan.js` | Camera colour reading |
| `js/progress.js` | XP, levels, achievements, world-rank lookups, achievement pop-ups |
| `js/wca-ranks.js` | The world ranking table |
| `js/skewb-method.js` | The Skewb beginner method and coach: a small Skewb model built from cubing.js's, step checks, hints, and a white-layer search |
| `js/gan-cube.js` | Finds and connects to GAN cubes, handles their address, works out fair times (checked by `tools/check-gan-cube.mjs`, which uses the pretend cube in `tools/fake-gan-cube.mjs`) |
| `js/vendor/gan-protocol.js` | GAN's encrypted message formats, bundled from [smartcube-web-bluetooth](https://github.com/poliva/smartcube-web-bluetooth) (MIT), commit `2077416`. Generated, so don't edit it by hand |
| `js/nav.js` | The shared top menu |
| `css/site.css` | Shared styles for the newer pages |

### Checks

Run from the repo root with Node; each prints one line per check. No cube needed.

```bash
node tools/check-method-algs.mjs   # the algorithms
node tools/check-gan-cube.mjs      # connecting to GAN cubes, lost turns, timing
```

## Ideas for next time

- Charts of timer progress over weeks
- Gyroscope: newer GAN cubes report how they're being held, so the 3D cube could tilt along with the real one
- Smart-cube algorithm trainer: the Alg Trainer checks that you did the algorithm right, and how fast
- Competition info: how rounds and cutoffs work, links to find a local competition
- Choose your own algorithm for each case, saved per device
- Full CMLL (42 cases) for Roux, and CLL / EG for 2x2
- Achievements for learning F2L, Ortega and Roux
