import { COLOURS, grain, pixelTable } from "./colours.js";
import { clear, copyGrains, createWorld, pour, step } from "./sand.js";

// Inside another page the link back home is already around it.
if (window.top !== window.self) document.documentElement.classList.add("framed");

const STEPS_PER_SECOND = 120;
const POUR_RADIUS = 3;
const POUR_PER_STEP = 5;
const RAINBOW_SECONDS = 1.4; // seconds per colour
const DEMO_STOPS_AT = 0.3; // share of the screen filled

const canvas = document.getElementById("sand");
const ctx = canvas.getContext("2d");
const hint = document.getElementById("hint");
const swatches = document.getElementById("swatches");
const pixels = pixelTable();
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

let world = createWorld(1, 1);
let cell = 4;
let image = ctx.createImageData(1, 1);
let image32 = new Uint32Array(image.data.buffer);
let chosen = -1; // -1 = rainbow
let clock = 0;
let grains = 0;
let touched = false;
const pointers = new Map();

function currentColour() {
    return chosen >= 0 ? chosen : Math.floor(clock / RAINBOW_SECONDS) % COLOURS.length;
}

const pickGrain = () => grain(currentColour());

// Bigger screens get bigger grains, so the grid stays around 150k cells.
function fit() {
    const w = innerWidth;
    const h = innerHeight;
    cell = Math.max(3, Math.ceil(Math.sqrt((w * h) / 150000)));
    const next = createWorld(Math.ceil(w / cell), Math.ceil(h / cell));
    if (world.cols > 1) copyGrains(world, next);
    else startingDunes(next);
    world = next;

    canvas.width = world.cols;
    canvas.height = world.rows;
    canvas.style.width = `${world.cols * cell}px`;
    canvas.style.height = `${world.rows * cell}px`;
    image = ctx.createImageData(world.cols, world.rows);
    image32 = new Uint32Array(image.data.buffer);
}

// Striped hills to start with, so there's something to look at.
function startingDunes(w) {
    for (let x = 0; x < w.cols; x++) {
        const height = w.rows * (0.16 + 0.06 * Math.sin(x * 0.045) + 0.04 * Math.sin(x * 0.12 + 1));
        for (let depth = 0; depth < height; depth++) {
            const band = Math.floor((depth + Math.sin(x * 0.035) * 4) / 7);
            const colour = ((band % COLOURS.length) + COLOURS.length) % COLOURS.length;
            w.cells[(w.rows - 1 - depth) * w.cols + x] = grain(colour);
        }
    }
}

function toCells(event) {
    const box = canvas.getBoundingClientRect();
    return { x: (event.clientX - box.left) / cell, y: (event.clientY - box.top) / cell };
}

canvas.addEventListener("pointerdown", (event) => {
    canvas.setPointerCapture(event.pointerId);
    const { x, y } = toCells(event);
    pointers.set(event.pointerId, { x, y, lastX: x, lastY: y });
    if (!touched) {
        touched = true;
        hint.classList.add("gone");
    }
});

canvas.addEventListener("pointermove", (event) => {
    const p = pointers.get(event.pointerId);
    if (!p) return;
    Object.assign(p, toCells(event));
});

for (const type of ["pointerup", "pointercancel"]) {
    canvas.addEventListener(type, (event) => pointers.delete(event.pointerId));
}

// Pour along the whole path since the last step, so fast drags leave no gaps.
function pourFromPointers() {
    for (const p of pointers.values()) {
        const distance = Math.hypot(p.x - p.lastX, p.y - p.lastY);
        const spots = Math.max(1, Math.ceil(distance / POUR_RADIUS));
        for (let s = 1; s <= spots; s++) {
            const x = p.lastX + ((p.x - p.lastX) * s) / spots;
            const y = p.lastY + ((p.y - p.lastY) * s) / spots;
            pour(world, x, y, POUR_RADIUS, Math.ceil(POUR_PER_STEP / spots) + 2, pickGrain);
        }
        p.lastX = p.x;
        p.lastY = p.y;
    }
}

// Until someone touches the screen, a stream pours on its own.
function pourDemo() {
    if (touched || calm || grains > world.cols * world.rows * DEMO_STOPS_AT) return;
    const x = world.cols * (0.5 + 0.4 * Math.sin(clock * 0.25));
    pour(world, x, world.rows * 0.06, 2, 3, pickGrain);
}

function choose(index) {
    chosen = index;
    for (const button of swatches.querySelectorAll("[data-colour]")) {
        button.setAttribute("aria-pressed", String(Number(button.dataset.colour) === index));
    }
}

for (const [i, c] of COLOURS.entries()) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "swatch";
    button.dataset.colour = String(i);
    button.title = c.name;
    button.setAttribute("aria-label", c.name);
    button.setAttribute("aria-pressed", "false");
    button.style.setProperty("--c", c.hex); // CSP blocks inline style attributes
    swatches.append(button);
}
swatches.addEventListener("click", (event) => {
    const button = event.target.closest("[data-colour]");
    if (button) choose(Number(button.dataset.colour));
});

function empty() {
    clear(world);
    grains = 0;
}
document.getElementById("empty").addEventListener("click", empty);

addEventListener("keydown", (event) => {
    if (event.target.closest("input, textarea") || event.metaKey || event.ctrlKey) return;
    if (event.key === "Backspace" || event.key === "Delete") empty();
    else if (event.key === "0" || event.key.toLowerCase() === "r") choose(-1);
    else if (Number(event.key) >= 1 && Number(event.key) <= COLOURS.length) choose(Number(event.key) - 1);
});

function draw() {
    const { cells } = world;
    for (let i = 0; i < cells.length; i++) image32[i] = pixels[cells[i]];
    ctx.putImageData(image, 0, 0);
}

// Fixed steps, so the sand falls at the same speed on 60Hz and 144Hz screens.
let last = performance.now();
let owed = 0;
function frame(now) {
    const seconds = Math.min(0.1, (now - last) / 1000);
    last = now;
    owed += seconds * STEPS_PER_SECOND;
    let steps = 0;
    while (owed >= 1 && steps < 4) {
        clock += 1 / STEPS_PER_SECOND;
        pourFromPointers();
        pourDemo();
        grains = step(world);
        owed -= 1;
        steps++;
    }
    owed = Math.min(owed, 1);
    draw();
    requestAnimationFrame(frame);
}

addEventListener("resize", fit);
fit();
choose(-1);
requestAnimationFrame(frame);
