// Algorithms for the Alg Trainer's F2L, 2x2 (Ortega) and Roux tabs, and the Finger Tricks page.
// Every one is checked by tools/check-method-algs.mjs with the cube simulator: see CUBE_LAB.md.
// Only face and slice turns, no cube rotations, so each picture shows the cube the way you hold it.

// ---------- F2L: the 41 ways a corner and edge pair can sit, for the front-right slot ----------
// The numbers are this page's own (other sites number the cases differently).
export const F2L_GROUPS = [
    {
        title: "Easy inserts",
        tip: "The pair is already joined or lined up. These 3-4 move inserts are the building blocks of every other case.",
        algs: ["U R U' R'", "U' F' U F", "F' U' F", "R U R'"],
    },
    {
        title: "Corner on top, yellow facing sideways",
        tip: "Both pieces are in the top layer. Split them up or join them, then use an easy insert.",
        algs: [
            "U' R U R' U2 R U' R'", "U F' U' F U2 F' U F", "U' R U2 R' U2 R U' R'", "U F' U2 F U2 F' U F",
            "U' R U' R' U F' U' F", "U' R U R' U R U R'", "U' R U2 R' U F' U' F", "R U' R' U R U' R' U2 R U' R'",
            "U F' U F U' F' U' F", "U' R U' R' U R U R'", "R' D' R U' R' D R U R U' R'", "R U' R' U2 F' U' F",
        ],
    },
    {
        title: "Corner on top, yellow facing up",
        tip: "The cross colour (yellow here) facing up is the trickiest: turn the corner so it faces sideways, then pair it up.",
        algs: [
            "R U2 R' U' R U R'", "F' U2 F U F' U' F", "U R U2 R' U R U' R'", "U' F' U2 F U' F' U F",
            "U2 R U R' U R U' R'", "r U' r' U2 r U r'", "U R U' R' U' R U' R' U R U' R'", "F U R U' R' F' R U' R'",
        ],
    },
    {
        title: "Corner in the slot, edge on top",
        tip: "Take the corner out with the edge, then put them back in together.",
        algs: [
            "U' R' F R F' R U R'", "U R U' R' U' F' U F", "R U' R' U R U' R'",
            "F' U F U' F' U F", "R U R' U' R U R'", "F' U' F U F' U' F",
        ],
    },
    {
        title: "Edge in the slot, corner on top",
        tip: "The edge is in the right place but maybe flipped. Take it out with the corner and pair them.",
        algs: [
            "U' R' F R F' R U' R'", "U R U' R' U R U' R' U R U' R'", "U' R U' R' U2 R U' R'",
            "U R U R' U2 R U R'", "U' R U R' U F' U' F", "U F' U' F U' R U R'",
        ],
    },
    {
        title: "Both in the slot, but wrong",
        tip: "Both pieces are in the slot but twisted or flipped. These are the longest; learn them last.",
        algs: [
            "R2 U2 F R2 F' U2 R' U R'", "R U' R' U' R U R' U2 R U' R'", "R U' R' U R U2 R' U R U' R'",
            "R U R' U' R U' R' U2 F' U' F", "R U' R' F R U R' U' F' R U' R'",
        ],
    },
];

// ---------- 2x2: the Ortega method ----------
// Step 2 (orient the top) uses the same 7 shapes as 3x3 OCLL, with short 2x2 algorithms.
export const ORTEGA_OLL = [
    ["o2-sune", "Sune", "R U R' U R U2 R'"],
    ["o2-antisune", "Anti-Sune", "R U2 R' U' R U' R'"],
    ["o2-h", "H", "R2 U2 R U2 R2"],
    ["o2-pi", "Pi", "F R U R' U' R U R' U' F'"],
    ["o2-u", "U (Headlights)", "F R U R' U' F'"],
    ["o2-t", "T (Chameleon)", "R U R' U' R' F R F'"],
    ["o2-l", "L (Bowtie)", "F R' F' R U R U' R'"],
];

// Step 3 (PBL: permute both layers). "Adjacent" = two corners next to each other swapped: one side of
// that layer has matching colours (the "bar"). "Diagonal" = two opposite corners swapped: no bar.
// [id, name, alg, top layer, bottom layer, where to hold the top bar, where to hold the bottom bar]
export const ORTEGA_PBL = [
    ["o2-j", "Top adjacent", "R U R' F' R U R' U' R' F R2 U' R'", "adj", "solved", "left", null],
    ["o2-y", "Top diagonal", "F R U' R' U' R U R' F' R U R' U' R' F R F'", "diag", "solved", null, null],
    ["o2-adjadj", "Both adjacent", "R2 U' B2 U2 R2 U' R2", "adj", "adj", "front", "front"],
    ["o2-diagdiag", "Both diagonal", "R2 F2 R2", "diag", "diag", null, null],
    ["o2-adjdiag", "Top adjacent, bottom diagonal", "R U' R F2 R' U R'", "adj", "diag", "front", null],
    ["o2-diagadj", "Top diagonal, bottom adjacent", "R U' F U2 F' U R'", "diag", "adj", null, "back"],
];

// ---------- Roux ----------
// Step 3 (CMLL) the 2-look way: orient the corners with the OCLL algorithms (shared with CFOP's
// OLL 21-27), then swap corners with one of these. Edges in the middle slice don't matter yet.
export const ROUX_CORNER_SWAPS = [
    ["roux-adj", "Swap two next to each other", "R U R' F' R U R' U' R' F R2 U' R'"],
    ["roux-diag", "Swap two opposite corners", "F R U' R' U' R U R' F' R U R' U' R' F R F'"],
];

// Step 4a (edge orientation). "Bad" edges have their white or yellow sticker facing sideways.
// `bad` lists the bad edges in the case as set up, so the checker can confirm the name.
export const ROUX_EO = [
    ["roux-eo-arrow", "Arrow", "M' U M", ["UF", "UL", "UR", "DF"]],
    ["roux-eo-four", "Four on top", "M U2 M U2 M U M", ["UF", "UB", "UL", "UR"]],
    ["roux-eo-twotwo", "Two on top, two below", "M2 U M U M", ["UF", "UL", "DF", "DB"]],
    ["roux-eo-bottom", "Two below only", "M U M U' M' U M'", ["DF", "DB"]],
];

// Step 4c (the last four edges, all in the middle slice).
export const ROUX_EP = [
    ["roux-ep-a", "Three-cycle (one way)", "M' U2 M U2"],
    ["roux-ep-b", "Three-cycle (other way)", "M U2 M' U2"],
    ["roux-ep-swap", "Two swaps", "M2 U2 M2 U2"],
];

// ---------- Finger Tricks page: triggers for the 6-times challenge ----------
// [name, alg, why]. Each one brings a solved cube back to solved after exactly 6 goes.
export const FINGER_TRIGGERS = [
    ["Sexy move", "R U R' U'", "The most famous trigger. It's in loads of OLL and PLL algorithms."],
    ["Reverse sexy", "U R U' R'", "The same moves turned around. Used to put F2L pairs in."],
    ["Sledgehammer", "R' F R F'", "Bangs the front-right corner. Used in OLL and T-perm."],
    ["Sune", "R U R' U R U2 R'", "A whole OLL algorithm, and only right hand flicks and wrist turns."],
    ["Anti-Sune", "R U2 R' U' R U' R'", "Sune's twin, going the other way."],
    ["Left sexy move", "L' U' L U", "The sexy move with your left hand. Good for left-side F2L pairs."],
];
