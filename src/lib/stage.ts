/**
 * Where parcels stand in the order demo. Plain numbers, no drawing code.
 *
 * Each of the 8 workers has a bay. The orders a worker creates stack up on the
 * floor of that bay, and the ones that time out drop below the floor.
 */
export const workers = 8;

export type Stage = {
  /** Distance from one parcel to the next. */
  cell: number;
  /** Side of one parcel. */
  size: number;
  /** Parcels side by side in one stack. */
  columns: number;
  /** Width of one bay. */
  bay: number;
};

/** For two scenes side by side. 25 parcels make a full 5 by 5 stack. */
export const wideStage: Stage = { cell: 15, size: 14, columns: 5, bay: 81 };

/** For a phone. Narrow, tall stacks keep every parcel big enough to see. */
export const narrowStage: Stage = { cell: 12.5, size: 11.5, columns: 3, bay: 41 };

/** Shares orders out over the bays, so the first bays get any left over. */
export function perBay(total: number): number[] {
  return Array.from({ length: workers }, (_, i) =>
    Math.floor(total / workers) + (i < total % workers ? 1 : 0),
  );
}

export type Point = { x: number; y: number };

/** Top left corners of a stack, filled from the floor up or from it down. */
export function stack(
  stage: Stage,
  bay: number,
  count: number,
  floor: number,
  direction: "up" | "down",
): Point[] {
  const { cell, size, columns } = stage;
  const width = columns * cell - (cell - size);
  const left = bay * stage.bay + (stage.bay - width) / 2;
  return Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / columns);
    return {
      x: left + (i % columns) * cell,
      y: direction === "up" ? floor - size - row * cell : floor + row * cell,
    };
  });
}

export function stackHeight(stage: Stage, count: number): number {
  return Math.ceil(count / stage.columns) * stage.cell;
}
