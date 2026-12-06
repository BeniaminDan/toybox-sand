export const COLOURS = [
    { name: "Sunflower", hex: "#f2c14e" },
    { name: "Coral", hex: "#f78154" },
    { name: "Berry", hex: "#b4436c" },
    { name: "Sea green", hex: "#4d9078" },
    { name: "Leaf", hex: "#7fb069" },
    { name: "Sky", hex: "#3e7cb1" },
    { name: "Chalk", hex: "#f4efe6" },
];

export const BACKGROUND = "#231a1d";

export const RAINBOW = `conic-gradient(${[...COLOURS.slice(0, -1), COLOURS[0]].map((c) => c.hex).join(", ")})`;

const SHADES = [0.84, 0.93, 1, 1.08];

export function grain(colourIndex, random = Math.random) {
    return 1 + colourIndex * SHADES.length + Math.floor(random() * SHADES.length);
}

export function colourOf(grainId) {
    return Math.floor((grainId - 1) / SHADES.length);
}

export function pixelTable() {
    const table = new Uint32Array(1 + COLOURS.length * SHADES.length);
    table[0] = pack(rgb(BACKGROUND));
    COLOURS.forEach((colour, c) => {
        const [r, g, b] = rgb(colour.hex);
        SHADES.forEach((shade, s) => {
            table[1 + c * SHADES.length + s] = pack([r * shade, g * shade, b * shade]);
        });
    });
    return table;
}

function rgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [n >> 16, (n >> 8) & 255, n & 255];
}

// ImageData bytes are RGBA, so a little-endian Uint32 reads ABGR
function pack([r, g, b]) {
    const byte = (v) => Math.max(0, Math.min(255, Math.round(v)));
    return ((255 << 24) | (byte(b) << 16) | (byte(g) << 8) | byte(r)) >>> 0;
}
