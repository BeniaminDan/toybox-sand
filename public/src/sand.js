export function createWorld(cols, rows) {
    return { cols, rows, cells: new Uint8Array(cols * rows) };
}

export function clear(world) {
    world.cells.fill(0);
}

export function copyGrains(from, to) {
    const shift = to.rows - from.rows;
    for (let y = 0; y < from.rows; y++) {
        const ty = y + shift;
        if (ty < 0 || ty >= to.rows) continue;
        const width = Math.min(from.cols, to.cols);
        to.cells.set(from.cells.subarray(y * from.cols, y * from.cols + width), ty * to.cols);
    }
}

export function pour(world, x, y, radius, amount, pickColour, random = Math.random) {
    const { cols, rows, cells } = world;
    for (let n = 0; n < amount; n++) {
        const angle = random() * Math.PI * 2;
        const distance = Math.sqrt(random()) * radius;
        const cx = Math.round(x + Math.cos(angle) * distance);
        const cy = Math.round(y + Math.sin(angle) * distance);
        if (cx < 0 || cx >= cols || cy < 0 || cy >= rows) continue;
        const i = cy * cols + cx;
        if (cells[i] === 0) cells[i] = pickColour();
    }
}

// Bottom row first, so a grain can only move once per step.
export function step(world, random = Math.random) {
    const { cols, rows, cells } = world;
    let grains = 0;
    for (let x = 0; x < cols; x++) if (cells[(rows - 1) * cols + x]) grains++;

    for (let y = rows - 2; y >= 0; y--) {
        const leftToRight = random() < 0.5; // so piles don't lean one way
        for (let n = 0; n < cols; n++) {
            const x = leftToRight ? n : cols - 1 - n;
            const i = y * cols + x;
            const grain = cells[i];
            if (grain === 0) continue;
            grains++;

            const below = i + cols;
            let target = -1;
            if (cells[below] === 0) {
                target = below;
            } else {
                const left = x > 0 && cells[below - 1] === 0;
                const right = x < cols - 1 && cells[below + 1] === 0;
                if (left && right) target = random() < 0.5 ? below - 1 : below + 1;
                else if (left) target = below - 1;
                else if (right) target = below + 1;
            }
            if (target !== -1) {
                cells[target] = grain;
                cells[i] = 0;
            }
        }
    }
    return grains;
}
