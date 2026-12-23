/**
 * Where every parcel stands in the order demo. Plain numbers, no drawing code.
 *
 * Orders wait on a shelf, and below it are the gates of the 8 workers. The
 * orders that a worker creates stack up on the floor under its gate. The ones
 * that time out drop below the floor, to the ground.
 */
import { rules, type Step } from "./simulation.ts";

const { orders, workers } = rules;

type Sizes = {
  /** Width of one worker's bay. */
  bay: number;
  /** Side of a gate. */
  gate: number;
  /** From one parcel to the next. There is a gap of 1 between them. */
  cell: number;
  /** Parcels side by side in one stack. */
  columns: number;
  /** Room for the most orders that ever wait, get created or time out. */
  rows: { waiting: number; created: number; timedOut: number };
};

const line = 4; // The shelf and the floor.
const gap = 9; // Keeps a full stack off the line above it.

function buildStage({ bay, gate, cell, columns, rows }: Sizes) {
  const size = cell - 1;
  // Measured from the top. The shelf and the floor are the lines parcels stand on.
  const shelf = rows.waiting * cell;
  const gates = shelf + line;
  const floor = gates + gate + gap + rows.created * cell;
  const ground = floor + line + gap + rows.timedOut * cell;
  return {
    width: workers * bay,
    gate,
    cell,
    size,
    columns,
    line,
    shelf,
    gates,
    floor,
    ground,
    gateLeft: (worker: number) => worker * bay + Math.floor((bay - gate) / 2),
    stackLeft: (worker: number) => worker * bay + Math.floor((bay - columns * cell + 1) / 2),
  };
}

export type Stage = ReturnType<typeof buildStage>;

/** For a laptop. 25 parcels make a full 5 by 5 stack. */
export const wideStage = buildStage({
  bay: 79,
  gate: 22,
  cell: 15,
  columns: 5,
  rows: { waiting: 5, created: 5, timedOut: 4 },
});

/** For a phone. */
export const narrowStage = buildStage({
  bay: 41,
  gate: 17,
  cell: 10,
  columns: 4,
  rows: { waiting: 6, created: 7, timedOut: 5 },
});

export type Point = { x: number; y: number };

export type Move = { order: number; to: Point };

/** Knows which places are taken, and where a parcel goes when its order changes. */
export class Places {
  #stage: Stage;
  #waiting = new Set<number>();
  #created: number[] = Array(workers).fill(0);
  #timedOut: number[] = Array(workers).fill(0);

  constructor(stage: Stage) {
    this.#stage = stage;
  }

  /** Follows one step of the simulation. Returns the places of all parcels it may move. */
  follow({ order, state, worker = 0 }: Step): Move[] {
    const { gate, size, gates, gateLeft, floor, ground } = this.#stage;
    const inside = (gate - size) / 2;
    const under = order % workers;
    this.#waiting.delete(order);

    switch (state) {
      case "waiting":
        this.#waiting.add(order);
        return this.#onShelf(order);
      case "working":
        return [{ order, to: { x: gateLeft(worker) + inside, y: gates + inside } }, ...this.#onShelf(order)];
      case "created":
        return [{ order, to: this.#stacked(worker, this.#created[worker]++, floor) }];
      case "timedOut":
        return [{ order, to: this.#stacked(under, this.#timedOut[under]++, ground) }, ...this.#onShelf(order)];
      default:
        return [];
    }
  }

  /** The place of the nth parcel in a stack. */
  #stacked(worker: number, nth: number, bottom: number): Point {
    const { cell, size, columns, stackLeft } = this.#stage;
    return {
      x: stackLeft(worker) + (nth % columns) * cell,
      y: bottom - size - Math.floor(nth / columns) * cell,
    };
  }

  /**
   * All parcels in one column of the shelf. The shelf holds a single pile, as
   * wide as the stage. An order keeps its column, which is above the gate it
   * will most likely go through. When one leaves, the ones above it drop.
   */
  #onShelf(order: number): Move[] {
    const { width, cell, size, columns, shelf } = this.#stage;
    const across = workers * columns;
    const column = (order % workers) * columns + (Math.floor(order / workers) % columns);
    const x = ((column + 0.5) * width) / across - size / 2;
    const moves: Move[] = [];
    for (let other = order % across; other < orders; other += across) {
      if (!this.#waiting.has(other)) continue;
      moves.push({ order: other, to: { x, y: shelf - size - moves.length * cell } });
    }
    return moves;
  }
}
