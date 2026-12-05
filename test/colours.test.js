import assert from "node:assert/strict";
import test from "node:test";
import { COLOURS, colourOf, grain, pixelTable } from "../public/src/colours.js";

test("every grain id is above zero and maps back to its colour", () => {
    COLOURS.forEach((_, c) => {
        for (const r of [0, 0.3, 0.6, 0.999]) {
            const id = grain(c, () => r);
            assert.ok(id > 0);
            assert.equal(colourOf(id), c);
        }
    });
});

test("the pixel table has a solid pixel for every grain id", () => {
    const table = pixelTable();
    const highest = grain(COLOURS.length - 1, () => 0.999);
    assert.equal(table.length, highest + 1);
    for (const pixel of table) assert.equal(pixel >>> 24, 255, "fully opaque");
});

test("grain ids fit in one byte", () => {
    assert.ok(grain(COLOURS.length - 1, () => 0.999) <= 255);
});
