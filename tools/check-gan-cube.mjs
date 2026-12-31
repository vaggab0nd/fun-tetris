// Checks js/gan-cube.js against a pretend GAN cube (tools/fake-gan-cube.mjs).
// Run from the repo root:  node tools/check-gan-cube.mjs
// Prints one line per check and exits non-zero if anything is wrong.

import { FakeGanCube } from "./fake-gan-cube.mjs";
import { connectGan, parseAddress, fairTimes } from "../js/gan-cube.js";
import { SOLVED } from "../js/cube-engine.js";

let failures = 0;
const check = (ok, what) => {
    if (!ok) failures++;
    console.log(`${ok ? "ok  " : "FAIL"} ${what}`);
};

const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function connect(cube, answers = []) {
    const asked = [];
    const lines = [];
    Object.defineProperty(globalThis, "navigator", { value: { bluetooth: cube.bluetooth }, configurable: true });
    const result = await connectGan({
        askAddress: async (name, wasWrong) => (asked.push(wasWrong), answers.shift() ?? null),
        log: (line) => lines.push(line),
    }).catch((error) => ({ error }));
    const moves = [];
    result.events$?.subscribe((e) => e.type === "MOVE" && moves.push(e.move));
    return { ...result, asked, moves, lines };
}

check(parseAddress(" ab-12-cd-34-ef-56 ") === "AB:12:CD:34:EF:56", "a typed address is tidied up");
check(parseAddress("AB:12:CD:34:EF") === null && parseAddress("ZZ:12:CD:34:EF:56") === null, "bad addresses are refused");

let cube = new FakeGanCube();
let c = await connect(cube);
check(!c.error && c.generation === "Gen4" && c.first.facelets === SOLVED, "connects, skipping an empty advert");
check(c.asked.length === 0, "doesn't ask for the address when it can be read");
check(cube.options.optionalManufacturerData?.length === 256, "asks the browser for the advert data");
cube.turn(["R"]);
cube.turn(["U", "R'", "U'"]);
await wait(20);
check(c.moves.join(" ") === "R U R' U'", "reads every turn when several share a message");
cube.lose = 1;
cube.turn(["F"]);
cube.turn(["D'"]);
await wait(20);
check(c.moves.join(" ") === "R U R' U' F D'", "gets a lost turn back from the cube's history");

cube = new FakeGanCube({ adverts: null });
c = await connect(cube);
check(!c.error && c.asked.length === 0, "remembers the address for next time");

store.clear();
cube = new FakeGanCube({ adverts: null });
c = await connect(cube, ["AB:12:CD:34:EF:57", "AB:12:CD:34:EF:56"]);
check(!c.error && c.asked.join() === "false,true", "spots a wrong typed address and asks again");

store.set("cubeLabGanAddresses", JSON.stringify({ GANi4_EF56: "00:00:00:00:00:01" }));
c = await connect(new FakeGanCube());
check(!c.error && c.asked.length === 0, "replaces a saved address that stopped working");
check(!c.lines.join().includes("AB:12"), "the report leaves the address out");

store.clear();
c = await connect(new FakeGanCube({ adverts: null }));
check(/no address/.test(c.error?.message), "cancelling the address question stops connecting");
c = await connect(new FakeGanCube({ service: "12345678-0000-1000-8000-00805f9b34fb" }));
check(/doesn't know/.test(c.error?.message), "an unknown kind of cube gets a clear message");

// A 20 second solve, cube clock 2% fast, turns arriving 0-80 ms late.
const real = Array.from({ length: 60 }, (_, i) => i * 340);
const jitter = (i) => (i * 37) % 81;
const times = fairTimes(real.map((r, i) => ({ t: 5000 + r + jitter(i), c: 900 + r * 1.02 })));
check(Math.abs(times.at(-1) - real.at(-1)) < 45, `fair time is right despite a fast clock (${times.at(-1)} vs ${real.at(-1)} ms)`);
check(fairTimes([{ t: 10, c: null }, { t: 60, c: null }]).join() === "0,50", "falls back to the computer's clock");

console.log(failures ? `\n${failures} failed` : "\nAll good");
process.exit(failures ? 1 : 0);
