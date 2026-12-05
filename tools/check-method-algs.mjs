// Checks every algorithm in js/method-algs.js with the cube simulator (js/cube-engine.js).
// Run from the repo root:  node tools/check-method-algs.mjs
// Prints one line per check and exits non-zero if anything is wrong.

import { Cube, invertAlg } from "../js/cube-engine.js";
import {
    F2L_GROUPS, ORTEGA_OLL, ORTEGA_PBL, ROUX_CORNER_SWAPS, ROUX_EO, ROUX_EP, FINGER_TRIGGERS,
} from "../js/method-algs.js";
import { OLL_ALGS } from "../js/cube-algs.js";

let failures = 0;
const check = (ok, what) => {
    if (!ok) failures++;
    console.log(`${ok ? "ok  " : "FAIL"} ${what}`);
};
const setup = (alg) => new Cube().apply(invertAlg(alg));
const AUF = ["", "U", "U2", "U'"];

const pieces = [];
for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const z of [-1, 0, 1]) {
    if ([x, y, z].filter((v) => v !== 0).length >= 2) pieces.push([x, y, z]);
}

// ---------- F2L ----------
// Everything below the top layer except the front-right slot must be left alone.
const otherF2L = pieces.filter(([x, y, z]) => y !== 1 && !(x === 1 && z === 1));
// Follow just the front-right pair: label its 5 stickers, blank the rest.
const PAIR = [[29, "a"], [15, "b"], [26, "c"], [23, "d"], [12, "e"]];
const blank = Array(54).fill(".");
PAIR.forEach(([i, ch]) => (blank[i] = ch));
const PAIR_ONLY = blank.join("");
const pairClass = (alg) =>
    AUF.map((u) => new Cube(PAIR_ONLY).apply(invertAlg(alg)).apply(u || []).toString()).sort()[0];
const FACELET = (ch, state) => state.indexOf(ch); // where a labelled sticker ended up
const groupOf = (alg) => {
    const s = new Cube(PAIR_ONLY).apply(invertAlg(alg)).toString();
    const white = FACELET("a", s);
    const edge = FACELET("d", s);
    const cornerTop = [0, 2, 6, 8].includes(white) || [9, 11, 18, 20, 36, 38, 45, 47].includes(white);
    const edgeInSlot = [23, 12].includes(edge) || [12, 23].includes(FACELET("e", s));
    const cornerInSlot = !cornerTop;
    if (cornerInSlot && edgeInSlot) return 5;
    if (cornerInSlot) return 3;
    if (edgeInSlot) return 4;
    return white < 9 ? 2 : 1; // corner on top: white on the U face or on a side
};

const classes = new Set();
let count = 0;
F2L_GROUPS.forEach((group, g) => {
    for (const alg of group.algs) {
        count++;
        const moved = new Cube().apply(alg);
        const solvesIt = setup(alg).apply(alg).f2lSolved([0, -1, 0]);
        const keeps = otherF2L.every((p) => moved.pieceSolved(p));
        let expected = g;
        if (g === 0) expected = 1; // easy inserts have the corner on top, white sideways
        check(solvesIt && keeps && groupOf(alg) === expected,
            `F2L ${count} ${alg}: solves the pair, keeps the rest of F2L, belongs in "${group.title}"`);
        classes.add(pairClass(alg));
    }
});
check(count === 41 && classes.size === 41, `F2L: 41 algorithms for 41 different cases (got ${count} / ${classes.size})`);

// ---------- Corners (2x2 and CMLL) ----------
const CORNERS = [[8, 20, 9], [2, 11, 45], [0, 47, 36], [6, 38, 18], [29, 15, 26], [27, 24, 44], [33, 42, 53], [35, 51, 17]];
const solvedNames = CORNERS.map((f) => f.map((i) => new Cube().stickers[i]).sort().join(""));
const corners = (c) => CORNERS.map((f) => {
    const col = f.map((i) => c.stickers[i]);
    return { piece: solvedNames.indexOf([...col].sort().join("")), up: "UD".includes(col[0]) };
});
function layerType(perm) {
    const found = new Set();
    for (let r = 0; r < 4; r++) {
        const right = [0, 1, 2, 3].filter((i) => perm[i] === (i + r) % 4);
        if (right.length === 4) return "solved";
        if (right.length === 2) found.add(Math.abs(right[0] - right[1]) === 2 ? "diag" : "adj");
    }
    return found.has("adj") ? "adj" : found.has("diag") ? "diag" : "?";
}
const layers = (c) => {
    const cs = corners(c);
    const top = cs.slice(0, 4);
    const bottom = cs.slice(4);
    return {
        topUp: top.every((x) => x.up && x.piece < 4),
        bottomDown: bottom.every((x) => x.up && x.piece >= 4),
        top: layerType(top.map((x) => x.piece)),
        bottom: layerType(bottom.map((x) => x.piece - 4)),
    };
};
const cornersSolvedUpToAUF = (c) => AUF.some((u) => {
    const t = c.clone().apply(u || []);
    return pieces.filter((p) => p.every((v) => v !== 0)).every((p) => t.pieceSolved(p));
});

for (const [id, name, alg] of ORTEGA_OLL) {
    const before = layers(setup(alg));
    const after = layers(setup(alg).apply(alg));
    check(before.bottomDown && !before.topUp && after.topUp && after.bottomDown,
        `2x2 ${name} (${id}) ${alg}: makes the top one colour, keeps the bottom face`);
}
// Which sides of a layer have a "bar" (both corner stickers on that side the same colour).
const BAR_STICKERS = {
    top: { front: [18, 20], right: [9, 11], back: [45, 47], left: [36, 38] },
    bottom: { front: [24, 26], right: [15, 17], back: [51, 53], left: [42, 44] },
};
const bars = (c, layer) => Object.entries(BAR_STICKERS[layer])
    .filter(([, [a, b]]) => c.stickers[a] === c.stickers[b]).map(([side]) => side);
for (const [id, name, alg, top, bottom, topBar, bottomBar] of ORTEGA_PBL) {
    const c = setup(alg);
    const before = layers(c);
    const after = layers(c.clone().apply(alg));
    const barOk = (layer, type, side) =>
        type === "adj" ? bars(c, layer).join() === side : type === "diag" ? bars(c, layer).length === 0 && side === null : side === null;
    check(before.topUp && before.bottomDown && before.top === top && before.bottom === bottom &&
        barOk("top", top, topBar) && barOk("bottom", bottom, bottomBar) &&
        after.top === "solved" && after.bottom === "solved",
        `2x2 ${name} (${id}) ${alg}: case is top ${top} / bottom ${bottom} (bars: ${topBar || "-"} / ${bottomBar || "-"}), and it solves it`);
}

// ---------- Roux ----------
const blocks = pieces.filter(([x, y]) => x !== 0 && y !== 1);
const keepsBlocks = (alg) => blocks.every((p) => new Cube().apply(alg).pieceSolved(p));

for (const n of [21, 22, 23, 24, 25, 26, 27]) {
    check(keepsBlocks(OLL_ALGS[n]), `Roux CMLL orient: OLL ${n} ${OLL_ALGS[n]} keeps both blocks`);
}
for (const [id, name, alg] of ROUX_CORNER_SWAPS) {
    const c = setup(alg);
    const headlights = id === "roux-adj" ? bars(c, "top").join() === "left" : bars(c, "top").length === 0;
    check(headlights && keepsBlocks(alg) && corners(c).slice(0, 4).every((x) => x.up) && !cornersSolvedUpToAUF(c) &&
        cornersSolvedUpToAUF(c.clone().apply(alg)),
        `Roux ${name} (${id}) ${alg}: ${id === "roux-adj" ? "headlights on the left" : "no headlights"}, keeps both blocks, solves the corners`);
}

const EDGES = { UF: [7, 19], UB: [1, 46], UL: [3, 37], UR: [5, 10], DF: [28, 25], DB: [34, 52] };
const badEdges = (c) => Object.entries(EDGES).filter(([, [a]]) => !"UD".includes(c.stickers[a])).map(([k]) => k);
const centresUpDown = (c) => "UD".includes(c.stickers[4]);
for (const [id, name, alg, bad] of ROUX_EO) {
    const c = setup(alg);
    const after = c.clone().apply(alg);
    check(keepsBlocks(alg) && c.stickers[4] === "U" && badEdges(c).sort().join() === [...bad].sort().join() &&
        badEdges(after).length === 0 && centresUpDown(after) && cornersSolvedUpToAUF(after),
        `Roux EO ${name} (${id}) ${alg}: bad edges ${bad.join(" ")} are all fixed`);
}
const ulur = (c) => c.pieceSolved([-1, 1, 0]) && c.pieceSolved([1, 1, 0]);
for (const [id, name, alg] of ROUX_EP) {
    const c = setup(alg);
    check(keepsBlocks(alg) && ulur(c) && badEdges(c).length === 0 && !c.isSolved() && c.clone().apply(alg).isSolved(),
        `Roux last edges ${name} (${id}) ${alg}: solves the cube`);
}

// ---------- Finger Tricks: the 6-times challenge ----------
for (const [name, alg] of FINGER_TRIGGERS) {
    const c = new Cube();
    let n = 0;
    do { c.apply(alg); n++; } while (!c.isSolved() && n < 100);
    check(n === 6, `Finger trick ${name} ${alg}: solved again after exactly 6 goes (got ${n})`);
}

console.log(failures ? `\n${failures} check(s) failed` : "\nAll checks passed");
process.exit(failures ? 1 : 0);
