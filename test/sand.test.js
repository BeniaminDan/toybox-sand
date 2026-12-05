import assert from "node:assert/strict";
import test from "node:test";
import { clear, copyGrains, createWorld, pour, step } from "../public/src/sand.js";

const at = (world, x, y) => world.cells[y * world.cols + x];
const put = (world, x, y, value = 1) => {
    world.cells[y * world.cols + x] = value;
};
const always = (value) => () => value;

test("a grain falls one cell per step until it reaches the floor", () => {
    const world = createWorld(3, 4);
    put(world, 1, 0, 7);
    step(world);
    assert.equal(at(world, 1, 1), 7);
    step(world);
    step(world);
    assert.equal(at(world, 1, 3), 7);
    step(world);
    assert.equal(at(world, 1, 3), 7, "it stays on the floor");
});

test("a grain on top of another slides down to a free side", () => {
    const world = createWorld(3, 2);
    put(world, 1, 1);
    put(world, 1, 0, 2);
    step(world, always(0.9)); // above one half, so it picks the right
    assert.equal(at(world, 2, 1), 2);
    assert.equal(at(world, 1, 0), 0);
});

test("a grain with no free cell below stays put", () => {
    const world = createWorld(3, 2);
    put(world, 0, 1);
    put(world, 1, 1);
    put(world, 2, 1);
    put(world, 1, 0, 2);
    step(world);
    assert.equal(at(world, 1, 0), 2);
});

test("a grain never slides through a wall", () => {
    const world = createWorld(2, 2);
    put(world, 0, 1);
    put(world, 0, 0, 2);
    step(world, always(0.1)); // would pick left, which is the wall
    assert.equal(at(world, 1, 1), 2);
});

test("step counts the grains and keeps every one", () => {
    const world = createWorld(10, 10);
    for (let x = 0; x < 10; x++) put(world, x, x % 4);
    for (let i = 0; i < 20; i++) assert.equal(step(world), 10);
});

test("pour fills empty cells only and stays inside the world", () => {
    const world = createWorld(5, 5);
    put(world, 2, 2, 9);
    let random = 0;
    pour(world, 2, 2, 10, 200, () => 3, () => (random = (random + 0.37) % 1));
    assert.equal(at(world, 2, 2), 9, "the grain that was there is untouched");
    assert.ok(world.cells.some((v) => v === 3));
    assert.equal(world.cells.length, 25);
});

test("clear empties the world", () => {
    const world = createWorld(4, 4);
    put(world, 1, 1);
    clear(world);
    assert.ok(world.cells.every((v) => v === 0));
});

test("copyGrains keeps sand on the floor when the screen grows or shrinks", () => {
    const small = createWorld(3, 2);
    put(small, 0, 1, 4);
    const big = createWorld(5, 4);
    copyGrains(small, big);
    assert.equal(at(big, 0, 3), 4);

    const tiny = createWorld(2, 1);
    copyGrains(big, tiny);
    assert.equal(at(tiny, 0, 0), 4);
});
