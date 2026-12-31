// Finds a GAN smart cube, connects to it and hands back its events.
//
// GAN cubes encrypt everything with a key made from the cube's own Bluetooth address, and browsers
// hide that address. So connecting has an extra step: read the address from the cube's radio
// "adverts" if the browser allows it, otherwise ask for it. A good address is remembered per cube.

import {
    GAN_CIC_LIST, GAN_ENCRYPTION_KEYS,
    GAN_GEN2_SERVICE, GAN_GEN2_COMMAND_CHARACTERISTIC, GAN_GEN2_STATE_CHARACTERISTIC,
    GAN_GEN3_SERVICE, GAN_GEN3_COMMAND_CHARACTERISTIC, GAN_GEN3_STATE_CHARACTERISTIC,
    GAN_GEN4_SERVICE, GAN_GEN4_COMMAND_CHARACTERISTIC, GAN_GEN4_STATE_CHARACTERISTIC,
    GanGen2CubeEncrypter, GanGen3CubeEncrypter, GanGen4CubeEncrypter,
    GanGen2ProtocolDriver, GanGen3ProtocolDriver, GanGen4ProtocolDriver,
    isValidGanGen2Packet, isValidGanGen3Packet, isValidGanGen4Packet,
    GanCubeClassicConnection, cubeTimestampLinearFit,
} from "./vendor/gan-protocol.js";

const GENERATIONS = [
    { name: "Gen2", service: GAN_GEN2_SERVICE, command: GAN_GEN2_COMMAND_CHARACTERISTIC, state: GAN_GEN2_STATE_CHARACTERISTIC,
        Encrypter: GanGen2CubeEncrypter, Driver: GanGen2ProtocolDriver, valid: isValidGanGen2Packet },
    { name: "Gen3", service: GAN_GEN3_SERVICE, command: GAN_GEN3_COMMAND_CHARACTERISTIC, state: GAN_GEN3_STATE_CHARACTERISTIC,
        Encrypter: GanGen3CubeEncrypter, Driver: GanGen3ProtocolDriver, valid: isValidGanGen3Packet },
    { name: "Gen4", service: GAN_GEN4_SERVICE, command: GAN_GEN4_COMMAND_CHARACTERISTIC, state: GAN_GEN4_STATE_CHARACTERISTIC,
        Encrypter: GanGen4CubeEncrypter, Driver: GanGen4ProtocolDriver, valid: isValidGanGen4Packet },
];

const DEVICE_INFO_SERVICE = "0000180a-0000-1000-8000-00805f9b34fb";
const STORE = "cubeLabGanAddresses";

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// ---------- The cube's address ----------

/** Tidies a typed address into AB:12:CD:34:EF:56, or returns null if it isn't one. */
export function parseAddress(text) {
    const hex = String(text || "").trim().replace(/[\s:-]/g, "");
    return /^[0-9a-f]{12}$/i.test(hex) ? hex.toUpperCase().match(/../g).join(":") : null;
}

function savedAddresses() {
    try {
        return JSON.parse(localStorage.getItem(STORE)) || {};
    } catch {
        return {};
    }
}

/** Has any GAN cube connected in this browser before? */
export const hasConnectedBefore = () => Object.keys(savedAddresses()).length > 0;

function saveAddress(name, address) {
    const all = savedAddresses();
    if (address) all[name] = address;
    else delete all[name];
    try {
        localStorage.setItem(STORE, JSON.stringify(all));
    } catch {
        // Storage unavailable - we'll just have to find the address again next time.
    }
}

/** The address is the last 6 bytes of GAN's "manufacturer data", back to front. */
function addressFromAdvert(data) {
    let view = null;
    if (data instanceof DataView) {
        // The Bluefy browser (iPhone/iPad) gives the raw bytes, with the company number in front.
        view = new DataView(data.buffer, data.byteOffset + 2, Math.min(9, data.byteLength - 2));
    } else {
        const id = GAN_CIC_LIST.find((n) => data?.has(n));
        if (id === undefined) return null;
        const raw = data.get(id);
        view = new DataView(raw.buffer, raw.byteOffset, Math.min(9, raw.byteLength));
    }
    if (view.byteLength < 6) return null;
    const bytes = [];
    for (let i = 1; i <= 6; i++) bytes.push(view.getUint8(view.byteLength - i).toString(16).padStart(2, "0"));
    return parseAddress(bytes.join(""));
}

/** Listens for the cube's adverts. Some of them are empty, so keep going until one has the address. */
function readAddress(device, timeoutMs, log) {
    if (typeof device.watchAdvertisements !== "function") {
        log("address: this browser can't read it (watchAdvertisements is off)");
        return Promise.resolve(null);
    }
    return new Promise((resolve) => {
        const abort = new AbortController();
        let adverts = 0;
        const finish = (address, why) => {
            clearTimeout(timer);
            device.removeEventListener("advertisementreceived", onAdvert);
            abort.abort();
            log(`address: ${why} (${adverts} adverts heard)`);
            resolve(address);
        };
        const onAdvert = (e) => {
            adverts++;
            const address = addressFromAdvert(e.manufacturerData);
            if (address) finish(address, "read from the cube");
        };
        const timer = setTimeout(() => finish(null, "gave up listening"), timeoutMs);
        device.addEventListener("advertisementreceived", onAdvert);
        device.watchAdvertisements({ signal: abort.signal }).catch((err) => {
            if (!abort.signal.aborted) finish(null, `listening failed: ${err.message}`);
        });
    });
}

// ---------- Connecting ----------

async function openWith(device, services, address, log) {
    const uuids = services.map((s) => s.uuid.toLowerCase());
    const gen = GENERATIONS.find((g) => uuids.includes(g.service));
    const service = services[uuids.indexOf(gen.service)];
    const command = await service.getCharacteristic(gen.command);
    const state = await service.getCharacteristic(gen.state);
    const key = GAN_ENCRYPTION_KEYS[gen.name === "Gen2" && device.name?.startsWith("AiCube") ? 1 : 0];
    const salt = new Uint8Array(address.split(":").map((b) => parseInt(b, 16)).reverse());
    const encrypter = new gen.Encrypter(new Uint8Array(key.key), new Uint8Array(key.iv), salt);

    let received = 0;
    let readable = 0;
    const validateDecrypted = (packet) => {
        received++;
        const ok = gen.valid(packet);
        if (ok) readable++;
        return ok;
    };
    const conn = await GanCubeClassicConnection.create(device, command, state, encrypter, new gen.Driver(), { validateDecrypted });

    // The first full report of the cube proves the address was right. Ask a few times: the first
    // request can get lost while the cube is still waking up.
    let first = null;
    const sub = conn.events$.subscribe((e) => {
        if (e.type === "FACELETS") first = first || e;
    });
    for (let i = 0; i < 4 && !first; i++) {
        await conn.sendCubeCommand({ type: "REQUEST_FACELETS" }).catch((err) => log(`request failed: ${err.message}`));
        for (let j = 0; j < 10 && !first; j++) await wait(100);
    }
    sub.unsubscribe();
    log(`${gen.name}: ${received} messages, ${readable} readable, state ${first ? "received" : "NOT received"}`);
    if (first) return { conn, first, generation: gen.name };
    // Drop our listeners but keep the Bluetooth link, so another address can be tried.
    conn.device.removeEventListener("gattserverdisconnected", conn.onDisconnect);
    state.removeEventListener("characteristicvaluechanged", conn.onStateUpdate);
    return null;
}

/**
 * Shows the browser's cube picker and connects.
 *  askAddress(name, wasWrong) - asks the person for the address; resolves to one, or null to cancel
 *  onStatus(text), log(text)  - progress for the person, and details for the connection report
 * Resolves to { name, generation, events$, first, send(type), disconnect() }.
 */
export async function connectGan({ askAddress, onStatus = () => {}, log = () => {} }) {
    const device = await navigator.bluetooth.requestDevice({
        filters: [{ namePrefix: "GAN" }, { namePrefix: "gan" }, { namePrefix: "MG" }, { namePrefix: "AiCube" }],
        optionalServices: [...GENERATIONS.map((g) => g.service), DEVICE_INFO_SERVICE],
        optionalManufacturerData: GAN_CIC_LIST,
    });
    const name = device.name || "GAN cube";
    log(`cube picked: ${name}`);

    // Cubes stop sending adverts once connected, so the address has to come first.
    let address = savedAddresses()[name] || null;
    let source = "saved";
    if (address) {
        log("address: using the saved one");
    } else {
        onStatus(`Found ${name}. Reading its address… keep turning a side so it stays awake`);
        address = await readAddress(device, 10000, log);
        source = "advert";
    }

    try {
        onStatus(`Connecting to ${name}…`);
        let gatt;
        let services;
        const link = async () => {
            gatt = await device.gatt.connect();
            services = await gatt.getPrimaryServices();
        };
        try {
            await link();
        } catch (err) {
            log(`first try failed: ${err.message}`);
            await wait(700);
            await link();
        }
        log(`services: ${services.map((s) => s.uuid).join(", ")}`);
        if (!services.some((s) => GENERATIONS.some((g) => g.service === s.uuid.toLowerCase()))) {
            throw new Error("this cube speaks a Bluetooth language this page doesn't know yet");
        }

        let wasWrong = false;
        for (;;) {
            if (!address) {
                onStatus(`${name} needs its address`);
                address = await askAddress(name, wasWrong);
                if (!address) throw new Error("no address given");
                source = "typed";
                // The cube may have dropped off while the person went to look for the address.
                if (!device.gatt.connected) await link();
            }
            onStatus(`Checking ${name}…`);
            const opened = await openWith(device, services, address, log);
            if (opened) {
                saveAddress(name, address);
                const { conn } = opened;
                return {
                    name,
                    generation: opened.generation,
                    first: opened.first,
                    events$: conn.events$,
                    send: (type) => conn.sendCubeCommand({ type }),
                    disconnect: () => conn.disconnect(),
                };
            }
            if (!device.gatt.connected) throw new Error("the cube disconnected. Turn a side to wake it and try again");
            log(`address (${source}) didn't work`);
            if (source === "saved") {
                // Forget it and have a proper look. That means hanging up, so the cube sends adverts again.
                saveAddress(name, null);
                device.gatt.disconnect();
                address = await readAddress(device, 10000, log);
                source = "advert";
                await link();
            } else {
                address = null;
                wasWrong = true;
            }
        }
    } catch (err) {
        if (device.gatt.connected) device.gatt.disconnect();
        throw err;
    }
}

// ---------- Fair timing ----------

/**
 * When each turn really happened, in ms after the first one.
 * Bluetooth delivers turns late and unevenly; the cube stamps them exactly, but its clock runs a
 * little fast or slow. Fitting one to the other gives the best of both (the idea is csTimer's).
 * moves: [{ t: when it reached us, c: the cube's own time, or null for a recovered turn }]
 */
export function fairTimes(moves) {
    const plain = moves.map((m) => m.t - moves[0].t);
    if (moves.length < 8 || moves.filter((m) => m.c != null).length < moves.length * 0.7) return plain;
    const fitted = cubeTimestampLinearFit(moves.map((m) => ({ localTimestamp: m.c == null ? null : m.t, cubeTimestamp: m.c })))
        .map((m) => m.cubeTimestamp);
    // If anything looks odd (the cube's clock jumped, say), trust the computer's clock instead.
    const sane = fitted.every((v, i) => Number.isFinite(v) && Math.abs(v - plain[i]) < 400 && (i === 0 || v >= fitted[i - 1]));
    return sane ? fitted : plain;
}
