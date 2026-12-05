// Step-by-step pictures for an algorithm: one small cube per move, with an arrow showing
// which way to turn, so you can follow it without reading the letters.
//
// Drawn here as SVG from the cube simulator (js/cube-engine.js), so it works offline and
// needs nothing from cubing.js. The view is from the front-right, like a cube on a table:
// the top (U), front (F) and right (R) faces are visible. Colours match cubing.js's default
// scheme (white top, green front, red right) so the pictures agree with the rest of the page.

import { Cube, FACES, splitAlg, invertAlg, parseMove } from "./cube-engine.js";

const COLORS = {
    U: "#ffffff", R: "#e03131", F: "#2f9e44",
    D: "#ffd43b", L: "#ff922b", B: "#1c7ed6",
    ".": "#9aa0a6", // pieces that don't matter for this step
};

// Same geometry as cube-engine.js: x = right, y = up, z = front.
const NORMALS = { U: [0, 1, 0], D: [0, -1, 0], R: [1, 0, 0], L: [-1, 0, 0], F: [0, 0, 1], B: [0, 0, -1] };
const FRAMES = {
    U: (r, c) => [c - 1, 1, r - 1],
    R: (r, c) => [1, 1 - r, 1 - c],
    F: (r, c) => [c - 1, 1 - r, 1],
};
// axis (0 = x, 1 = y, 2 = z), layers that turn, +90 degree turns for one move.
const MOVES = {
    R: [0, [1], -1], L: [0, [-1], 1], M: [0, [0], 1], x: [0, [-1, 0, 1], -1],
    U: [1, [1], -1], D: [1, [-1], 1], E: [1, [0], 1], y: [1, [-1, 0, 1], -1],
    F: [2, [1], -1], B: [2, [-1], 1], S: [2, [0], -1], z: [2, [-1, 0, 1], -1],
    r: [0, [1, 0], -1], l: [0, [-1, 0], 1],
    u: [1, [1, 0], -1], d: [1, [-1, 0], 1],
    f: [2, [1, 0], -1], b: [2, [-1, 0], 1],
};

// What each move means, in words, as you look at the front of the cube.
const WORDS = {
    R: ["Right side up", "Right side down"],
    L: ["Left side down", "Left side up"],
    M: ["Middle slice down", "Middle slice up"],
    U: ["Top to the left", "Top to the right"],
    D: ["Bottom to the right", "Bottom to the left"],
    E: ["Middle layer to the right", "Middle layer to the left"],
    F: ["Front clockwise", "Front anticlockwise"],
    B: ["Back anticlockwise", "Back clockwise"],
    S: ["Middle slice clockwise", "Middle slice anticlockwise"],
    r: ["Right two layers up", "Right two layers down"],
    l: ["Left two layers down", "Left two layers up"],
    u: ["Top two layers to the left", "Top two layers to the right"],
    d: ["Bottom two layers to the right", "Bottom two layers to the left"],
    f: ["Front two layers clockwise", "Front two layers anticlockwise"],
    b: ["Back two layers anticlockwise", "Back two layers clockwise"],
    x: ["Tip the whole cube back", "Tip the whole cube forward"],
    y: ["Turn the whole cube left", "Turn the whole cube right"],
    z: ["Tilt the whole cube right", "Tilt the whole cube left"],
};

export function describeMove(token) {
    const { family, amount } = parseMove(token);
    const q = ((amount % 4) + 4) % 4;
    if (q === 2) return WORDS[family][0].replace(/ (up|down|to the left|to the right|clockwise|anticlockwise|back|forward|left|right)$/, "") + ", half turn";
    return WORDS[family][q === 1 ? 0 : 1];
}

// Grey out the pieces a step doesn't care about. The mask is a facelet string (like the
// simulator's) where "." is grey; it's moved along with the cube, so it follows the pieces.
const LAYER = { top: [0, 1, 2] }; // the top row of each side face
function makeMask(kind) {
    const s = new Cube().stickers;
    const grey = (i) => (s[i] = ".");
    const faceStart = (f) => FACES.indexOf(f) * 9;
    if (kind === "F2L") {
        // Last-layer pieces are grey; everything else (including the pair you're inserting) shows.
        for (let i = 0; i < 9; i++) grey(faceStart("U") + i);
        for (const f of ["R", "F", "L", "B"]) LAYER.top.forEach((i) => grey(faceStart(f) + i));
    } else if (kind === "OLL" || kind === "OCLL" || kind === "EOLL") {
        // Only the top colour matters: the last layer's side stickers are grey.
        for (const f of ["R", "F", "L", "B"]) LAYER.top.forEach((i) => grey(faceStart(f) + i));
        // EOLL (making the cross) looks at the top edges only.
        if (kind === "EOLL") [0, 2, 6, 8].forEach((i) => grey(faceStart("U") + i));
    } else if (kind === "CMLL") {
        // Roux: only the corners and the two side blocks matter; the six edges left are grey.
        const edgeStickers = [[1, 46], [3, 37], [5, 10], [7, 19], [28, 25], [34, 52]];
        edgeStickers.flat().forEach(grey);
        [4, 22, 31, 49].forEach(grey); // centres of the middle slice
    }
    return s.join("");
}

// ---------- Drawing ----------

const S = 22; // pixels per sticker unit
const ISO = Math.cos(Math.PI / 6);
const project = ([x, y, z]) => [(x - z) * ISO * S, (-y + (x + z) * 0.5) * S];
const pts = (list) => list.map((p) => project(p).map((n) => n.toFixed(1)).join(",")).join(" ");

function axisIndexOf(normal) {
    return normal.findIndex((v) => v !== 0);
}

// The stickers on the three faces we can see, with their 3D corners.
function visibleStickers(size) {
    const out = [];
    const scale = size === 2 ? 0.75 : 1;
    const half = size === 2 ? 0.7 : 0.45;
    for (const face of ["U", "F", "R"]) {
        const n = NORMALS[face];
        const na = axisIndexOf(n);
        const tangents = [0, 1, 2].filter((a) => a !== na);
        for (let r = 0; r < 3; r++) {
            for (let c = 0; c < 3; c++) {
                if (size === 2 && (r === 1 || c === 1)) continue; // a 2x2 is just the corners
                const pos = FRAMES[face](r, c);
                const centre = pos.map((v, a) => (a === na ? 1.5 * n[na] : v * scale));
                const corner = (s1, s2) => {
                    const p = centre.slice();
                    p[tangents[0]] += s1 * half;
                    p[tangents[1]] += s2 * half;
                    return p;
                };
                out.push({
                    index: FACES.indexOf(face) * 9 + r * 3 + c,
                    poly: [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)],
                });
            }
        }
    }
    return out;
}

const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// Arrows for one move, drawn on each visible face the turning layer crosses.
function arrowsFor(token, size) {
    const { family, amount } = parseMove(token);
    const [axis, layers, quarters] = MOVES[family];
    const turns = (((quarters * amount) % 4) + 4) % 4;
    const dir = turns === 3 ? -1 : Math.sign(quarters * amount);
    const scale = size === 2 ? 0.75 : 1;
    const along = (layers.reduce((a, b) => a + b, 0) / layers.length) * scale;
    const arrows = [];
    for (const face of ["U", "F", "R"]) {
        const n = NORMALS[face];
        const na = axisIndexOf(n);
        if (na === axis) continue; // this face spins in place; the other two show it better
        const t = [0, 1, 2].find((a) => a !== axis && a !== na);
        const p = [0, 0, 0];
        p[axis] = along;
        p[na] = 1.5 * n[na];
        const e = [0, 0, 0];
        e[axis] = 1;
        const v = cross(e, p).map((c) => c * dir); // which way the stickers move
        const sgn = Math.sign(v[t]) || 1;
        const from = p.slice();
        const to = p.slice();
        from[na] = to[na] = 1.5 * n[na] * 1.02;
        from[t] = -1.15 * sgn;
        to[t] = 1.15 * sgn;
        arrows.push({ from: project(from), to: project(to), wide: layers.length });
    }
    return { arrows, half: turns === 2 };
}

function arrowSvg({ from, to, wide }, half) {
    const [x1, y1] = from;
    const [x2, y2] = to;
    const len = Math.hypot(x2 - x1, y2 - y1);
    const ux = (x2 - x1) / len;
    const uy = (y2 - y1) / len;
    const head = 9;
    const bx = x2 - ux * head;
    const by = y2 - uy * head;
    const px = -uy * head * 0.75;
    const py = ux * head * 0.75;
    const w = wide > 1 ? 6 : 4;
    const line = `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}"`;
    const tip = `<polygon points="${x2.toFixed(1)},${y2.toFixed(1)} ${(bx + px).toFixed(1)},${(by + py).toFixed(1)} ${(bx - px).toFixed(1)},${(by - py).toFixed(1)}"`;
    let svg = `${line} stroke="#fff" stroke-width="${w + 4}" stroke-linecap="round"/>` +
        `${tip} fill="#fff" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>` +
        `${line} stroke="#212529" stroke-width="${w}" stroke-linecap="round"/>` +
        `${tip} fill="#212529"/>`;
    if (half) {
        svg += `<circle cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="8" fill="#212529" stroke="#fff" stroke-width="2"/>` +
            `<text x="${x1.toFixed(1)}" y="${(y1 + 4).toFixed(1)}" font-size="11" font-weight="bold" text-anchor="middle" fill="#fff" font-family="sans-serif">2</text>`;
    }
    return svg;
}

// One cube picture. `stickers` is a 54-character facelet string; `move` adds its arrows.
export function cubeSvg(stickers, { size = 3, move = null } = {}) {
    const polys = visibleStickers(size)
        .map(({ index, poly }) =>
            `<polygon points="${pts(poly)}" fill="${COLORS[stickers[index]] || COLORS["."]}" stroke="#212529" stroke-width="1.5" stroke-linejoin="round"/>`)
        .join("");
    const body = [[-1.5, 1.5, -1.5], [1.5, 1.5, -1.5], [1.5, -1.5, -1.5], [1.5, -1.5, 1.5], [-1.5, -1.5, 1.5], [-1.5, 1.5, 1.5]];
    let arrows = "";
    if (move) {
        const { arrows: list, half } = arrowsFor(move, size);
        arrows = list.map((a) => arrowSvg(a, half)).join("");
    }
    const w = 3 * ISO * S + 12;
    return `<svg viewBox="${(-w).toFixed(1)} ${-3 * S - 6} ${(2 * w).toFixed(1)} ${6 * S + 12}" width="100%" role="img" aria-label="${move ? "Do " + move : "Cube"}">` +
        `<polygon points="${pts(body)}" fill="#212529"/>${polys}${arrows}</svg>`;
}

// Fill `box` with the pictures: the case, then one picture per move, then "Done".
// `stickering` greys out pieces that don't matter (F2L, OLL, CMLL...), `size` is 3 or 2.
export function renderMoveSteps(box, alg, { stickering = "", size = 3 } = {}) {
    box.innerHTML = "";
    const moves = splitAlg(alg);
    const colours = new Cube().apply(invertAlg(alg));
    const mask = new Cube(makeMask(stickering)).apply(invertAlg(alg));
    const view = () => colours.stickers.map((ch, i) => (mask.stickers[i] === "." ? "." : ch)).join("");

    moves.forEach((move, i) => {
        const step = document.createElement("figure");
        step.className = "move-step";
        step.innerHTML = cubeSvg(view(), { size, move }) +
            `<figcaption><span class="move-num">${i + 1}</span> <b>${move}</b><br>${describeMove(move)}</figcaption>`;
        box.append(step);
        colours.move(move);
        mask.move(move);
    });
    const done = document.createElement("figure");
    done.className = "move-step done";
    done.innerHTML = cubeSvg(view(), { size }) + "<figcaption><b>Done! ✓</b></figcaption>";
    box.append(done);
}
