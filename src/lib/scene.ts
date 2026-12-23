import { colours } from "./parcel-art";
import { newTally, rules, type State, type Step } from "./simulation";
import { Places, type Point, type Stage } from "./stage";

/** A parcel on its way to a place, or resting there. */
type Parcel = { state: State; from: Point; to: Point; leaves: number; lands: number };

/** Everything falls with the same gravity, so twice as deep takes 1.4 times as long. */
const fallTime = (from: Point, to: Point) => 67 * Math.sqrt(Math.abs(to.y - from.y));

/**
 * One side of the order demo, drawn on a canvas. The picture depends only on
 * the time, so the scene can also jump to a moment, or straight to the end.
 */
export class Scene {
  /** How many orders are in each state right now. */
  readonly tally = newTally();

  #canvas: HTMLCanvasElement;
  #stage: Stage;
  #steps: Step[];
  #patience?: number;
  #places: Places;
  #parcels: Parcel[] = [];
  #next = 0;
  #end = 0;

  /** With `patience`, the parcels fill up with black as their sender's time runs out. */
  constructor(canvas: HTMLCanvasElement, stage: Stage, steps: Step[], patience?: number) {
    this.#canvas = canvas;
    this.#stage = stage;
    this.#steps = steps;
    this.#patience = patience;
    this.#places = new Places(stage);
  }

  /** Moves on to this moment and draws it. Returns true while there is more to come. */
  show(now: number): boolean {
    while (this.#next < this.#steps.length && this.#steps[this.#next].at <= now) {
      this.#follow(this.#steps[this.#next++]);
    }
    this.#draw(now);
    return this.#next < this.#steps.length || now < this.#end;
  }

  #follow(step: Step) {
    this.tally[this.#parcels[step.order]?.state ?? "coming"]--;
    this.tally[step.state]++;

    for (const { order, to } of this.#places.follow(step)) {
      const parcel: Parcel | undefined = this.#parcels[order];
      const state = order === step.order ? step.state : parcel.state;
      if (parcel?.state === state && parcel.to.y === to.y) continue; // It stays where it is.

      // A new order falls in from above the stage.
      const from = parcel ? position(parcel, step.at) : { x: to.x, y: -this.#stage.cell };
      const lands = step.at + fallTime(from, to);
      this.#parcels[order] = { state, from, to, leaves: step.at, lands };
      this.#end = Math.max(this.#end, lands);
    }
  }

  #draw(now: number) {
    const context = this.#canvas.getContext("2d");
    if (!context) return;
    const { width, height } = this.#canvas;
    context.clearRect(0, 0, width, height);

    // Whole pixels keep the thin outlines sharp on every screen.
    const scale = width / this.#stage.width;
    const size = Math.floor(this.#stage.size * scale);
    const draw = (parcel: Parcel, order: number) => {
      const { x, y } = position(parcel, now);
      const waited = now - (order * rules.arrival) / rules.orders;
      const timeUsed = this.#patience ? Math.min(waited / this.#patience, 1) : 0;
      drawParcel(context, Math.round(x * scale), Math.round(y * scale), size, parcel.state, timeUsed);
    };

    // The ones that time out fall in front of everything else.
    this.#parcels.forEach((parcel, order) => parcel.state !== "timedOut" && draw(parcel, order));
    this.#parcels.forEach((parcel, order) => parcel.state === "timedOut" && draw(parcel, order));
  }
}

function position({ from, to, leaves, lands }: Parcel, now: number): Point {
  if (now >= lands) return to;
  const time = (now - leaves) / (lands - leaves);
  const falling = time ** 2;
  const slowingDown = 1 - (1 - time) ** 2;
  return {
    x: from.x + (to.x - from.x) * slowingDown,
    y: from.y + (to.y - from.y) * (to.y > from.y ? falling : slowingDown),
  };
}

/** Cardboard while it waits, white once it is created, black when it has timed out. */
function drawParcel(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  state: State,
  timeUsed: number,
) {
  context.fillStyle = colours.ink;
  context.fillRect(x, y, size, size);
  if (state === "timedOut") return;

  const created = state === "created";
  const outline = Math.max(1, Math.round(size / 14));
  const inside = size - 2 * outline;
  const tape = Math.max(2, Math.round(size / 5));
  context.fillStyle = created ? colours.white : colours.card;
  context.fillRect(x + outline, y + outline, inside, inside);
  context.fillStyle = created ? `${colours.blue}59` : colours.tape; // A light blue, 35% of the full one.
  context.fillRect(x + Math.round((size - tape) / 2), y + outline, tape, inside);
  if (created) return;

  const level = Math.round(inside * timeUsed);
  context.fillStyle = colours.ink;
  context.fillRect(x + outline, y + outline + inside - level, inside, level);
}
