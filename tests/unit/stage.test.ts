import assert from "node:assert/strict";
import { test } from "node:test";
import { simulate } from "../../src/lib/simulation.ts";
import { narrowStage, Places, wideStage, type Point, type Stage } from "../../src/lib/stage.ts";

for (const [name, stage] of Object.entries({ narrowStage, wideStage })) {
  for (const queue of [false, true]) {
    for (const crash of [false, true]) {
      test(`${name}, queue ${queue}, crash ${crash}: every parcel is in full view, in a neat pile`, () => {
        const places = new Places(stage);
        const parcels = new Map<number, Point>();
        const steps = simulate({ queue, crash });

        steps.forEach((step, i) => {
          for (const { order, to } of places.follow(step)) parcels.set(order, to);
          // Look once everything at this moment is done.
          if (steps[i + 1]?.at !== step.at) check(stage, [...parcels.values()], `at ${step.at} ms`);
        });
      });
    }
  }
}

function check(stage: Stage, parcels: Point[], when: string) {
  const { width, cell, size, shelf, gates, gate, floor, ground } = stage;
  const taken = new Set(parcels.map(({ x, y }) => `${x} ${y}`));

  parcels.sort((a, b) => a.x - b.x);
  parcels.forEach(({ x, y }, i) => {
    const where = `${when}, the parcel at ${x} ${y}`;
    assert.ok(x >= 0 && x + size <= width && y >= 0 && y + size <= ground, `${where} is cut off`);

    const inGate = y > gates && y + size < gates + gate;
    const onLine = [shelf, floor, ground].includes(y + size);
    assert.ok(inGate || onLine || taken.has(`${x} ${y + cell}`), `${where} floats in the air`);

    for (const other of parcels.slice(i + 1)) {
      if (other.x >= x + cell) break;
      assert.ok(Math.abs(other.y - y) >= cell, `${where} overlaps the one at ${other.x} ${other.y}`);
    }
  });
}
