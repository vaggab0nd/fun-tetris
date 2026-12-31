// A pretend GAN "Gen4" smart cube for tests: a stand-in for navigator.bluetooth that sends real
// encrypted messages, so js/gan-cube.js and smartcube.html can be tested without a cube.

import { Cube } from "../js/cube-engine.js";
import {
    GAN_ENCRYPTION_KEYS, GAN_GEN4_SERVICE, GAN_GEN4_COMMAND_CHARACTERISTIC, GAN_GEN4_STATE_CHARACTERISTIC,
    GanGen4CubeEncrypter,
} from "../js/vendor/gan-protocol.js";

const CORNERS = [[8, 9, 20], [6, 18, 38], [0, 36, 47], [2, 45, 11], [29, 26, 15], [27, 44, 24], [33, 53, 42], [35, 17, 51]];
const EDGES = [[5, 10], [7, 19], [3, 37], [1, 46], [32, 16], [28, 25], [30, 43], [34, 52], [23, 12], [21, 41], [50, 39], [48, 14]];
const FACES = "URFDLB";
const faceOf = (i) => FACES[Math.floor(i / 9)];

function pieces(facelets, slots) {
    return slots.map((slot) => {
        const seen = slot.map((i) => facelets[i]);
        for (let p = 0; p < slots.length; p++) {
            const home = slots[p].map(faceOf);
            for (let o = 0; o < home.length; o++) {
                if (home.every((f, i) => seen[(i + o) % home.length] === f)) return [p, o];
            }
        }
        throw new Error("impossible piece");
    });
}

const bits = (value, n) => value.toString(2).padStart(n, "0");
const u16le = (v) => [v & 255, v >> 8];

export class FakeGanCube extends EventTarget {
    /** options: address, adverts (list of true/false: does each one carry the address?), clockRate, service */
    constructor({ name = "GANi4_EF56", address = "AB:12:CD:34:EF:56", adverts = [false, true], clockRate = 1,
        service = GAN_GEN4_SERVICE } = {}) {
        super();
        Object.assign(this, { name, address, adverts, clockRate, cube: new Cube(), serial: 7, history: [], lose: 0, requests: [] });
        const salt = new Uint8Array(address.split(":").map((b) => parseInt(b, 16)).reverse());
        const { key, iv } = GAN_ENCRYPTION_KEYS[0];
        this.crypt = new GanGen4CubeEncrypter(new Uint8Array(key), new Uint8Array(iv), salt);
        if (adverts === null) this.watchAdvertisements = undefined;

        this.state = new EventTarget();
        this.state.startNotifications = async () => {};
        this.state.stopNotifications = async () => {};
        const gattService = {
            uuid: service, device: this,
            getCharacteristic: async (uuid) => ({
                [GAN_GEN4_STATE_CHARACTERISTIC]: this.state, [GAN_GEN4_COMMAND_CHARACTERISTIC]: this.command,
            })[uuid],
        };
        this.command = {
            service: gattService, properties: { write: true },
            writeValueWithResponse: async (value) => this.onCommand(this.crypt.decrypt(new Uint8Array(value))),
        };
        this.gatt = {
            connected: false,
            connect: async () => ((this.gatt.connected = true), this.gatt),
            getPrimaryServices: async () => [gattService],
            disconnect: () => {
                this.gatt.connected = false;
                this.dispatchEvent(new Event("gattserverdisconnected"));
            },
        };
        this.bluetooth = {
            requestDevice: async (options) => ((this.options = options), this),
        };
    }

    async watchAdvertisements() {
        const bytes = this.address.split(":").map((b) => parseInt(b, 16)).reverse();
        this.adverts.forEach((full, i) => setTimeout(() => {
            if (this.gatt.connected) return; // like a real cube: silent once connected
            const e = new Event("advertisementreceived");
            e.manufacturerData = new Map(full ? [[0x0601, new DataView(new Uint8Array([1, 2, 3, ...bytes]).buffer)]] : []);
            this.dispatchEvent(e);
        }, 20 * (i + 1)));
    }

    send(bytes) {
        const padded = new Uint8Array(Math.max(20, bytes.length));
        padded.set(bytes);
        this.state.value = new DataView(this.crypt.encrypt(padded).buffer);
        this.state.dispatchEvent(new Event("characteristicvaluechanged"));
    }

    onCommand(msg) {
        this.requests.push(msg[0] === 0xdd ? msg[3] : msg[0]);
        if (msg[0] === 0xdd && msg[3] === 0xed) this.sendState();
        else if (msg[0] === 0xdd && msg[3] === 0xef) this.send([0xef, 2, 0, 88]);
        else if (msg[0] === 0xd2) this.cube = new Cube();
        else if (msg[0] === 0xd1 && !this.forgetful) {
            const [, , from, , count] = msg;
            const codes = [];
            for (let i = 0; i < count; i++) {
                const move = this.history.find((h) => h.serial === ((from - i) & 255));
                codes.push(move ? ("DUBFLR".indexOf(move.face) << 1) | move.dir : 0xf);
            }
            const packed = [];
            for (let i = 0; i < codes.length; i += 2) packed.push((codes[i] << 4) | codes[i + 1]);
            this.send([0xd1, packed.length + 1, from, ...packed]);
        }
    }

    sendState() {
        const text = this.cube.toString();
        const corners = pieces(text, CORNERS);
        const edges = pieces(text, EDGES);
        const body = corners.slice(0, 7).map(([p]) => bits(p, 3)).join("") + corners.slice(0, 7).map(([, o]) => bits(o, 2)).join("")
            + "00" + edges.slice(0, 11).map(([p]) => bits(p, 4)).join("") + edges.slice(0, 11).map(([, o]) => bits(o, 1)).join("");
        const bytes = body.padEnd(96, "0").match(/.{8}/g).map((b) => parseInt(b, 2));
        this.send([0xed, 16, ...u16le(this.serial), ...bytes]);
    }

    /** Turns the cube. Several turns at once go in one message, as when someone is turning fast. */
    turn(moves, at = performance.now()) {
        const records = [];
        for (const move of moves) {
            this.cube.apply([move]);
            this.serial = (this.serial + 1) & 255;
            const face = move[0];
            const dir = move[1] === "'" ? 1 : 0;
            this.history.push({ serial: this.serial, face, dir });
            const time = Math.round(at * this.clockRate);
            records.push(1, 7, time & 255, (time >> 8) & 255, (time >> 16) & 255, time >>> 24, ...u16le(this.serial),
                (dir << 6) | [2, 32, 8, 1, 16, 4][FACES.indexOf(face)]);
        }
        if (this.lose > 0) this.lose--; // dropped on the way
        else this.send(records);
    }
}
