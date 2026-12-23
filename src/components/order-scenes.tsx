import {
  narrowStage,
  perBay,
  stack,
  stackHeight,
  wideStage,
  workers,
  type Point,
  type Stage,
} from "@/lib/stage";

type Counter = { label: string; value: number; key?: "card" | "white" | "ink" };

type SceneProps = {
  title: string;
  created: number;
  timedOut: number;
  counters: Counter[];
};

/** How the simulation ends: 200 orders, 8 workers, 5 seconds of patience. */
const direct: SceneProps = {
  title: "The sender waits for each order to be created",
  created: 104,
  timedOut: 96,
  counters: [
    { label: "On hold", value: 0, key: "card" },
    { label: "Created", value: 104, key: "white" },
    { label: "Timed out", value: 96, key: "ink" },
  ],
};

const queued: SceneProps = {
  title: "Each order is saved first, then queued",
  created: 200,
  timedOut: 0,
  counters: [
    { label: "Saved", value: 200 },
    { label: "In the queue", value: 0, key: "card" },
    { label: "Created", value: 200, key: "white" },
  ],
};

export function OrderScenes() {
  return (
    <div className="grid gap-x-12 gap-y-12 lg:grid-cols-2">
      <Scene {...direct} />
      <Scene {...queued} />
    </div>
  );
}

function Scene({ title, created, timedOut, counters }: SceneProps) {
  const description =
    timedOut > 0
      ? `Eight stacks hold the ${created} orders that were created. Below the floor lie the ${timedOut} that timed out.`
      : `Eight full stacks hold all ${created} orders. Nothing lies below the floor.`;
  return (
    <figure>
      <figcaption className="display text-[1.1875rem] sm:text-[1.3125rem]">
        {title}
      </figcaption>
      <div role="img" aria-label={description} className="mt-5">
        <Still stage={narrowStage} created={created} timedOut={timedOut} className="sm:hidden" />
        <Still stage={wideStage} created={created} timedOut={timedOut} className="max-sm:hidden" />
      </div>
      <dl className="mt-4 grid grid-cols-[1fr_1.15fr_1fr] border-t-2 border-ink sm:grid-cols-3">
        {counters.map((counter) => (
          <div key={counter.label} className="flex flex-col-reverse pt-3">
            <dt className="flex items-center gap-1.5 text-[0.875rem] whitespace-nowrap sm:text-base">
              {counter.key ? <Key fill={counter.key} /> : null}
              {counter.label}
            </dt>
            <dd className="display text-[2.25rem] sm:text-[2.75rem]">
              {counter.value}
            </dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}

const fills = { card: "fill-card", white: "fill-white", ink: "fill-ink" };

/** A small parcel beside a counter, so the counters explain the colours. */
function Key({ fill }: { fill: keyof typeof fills }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 14 14" className="size-3.5 shrink-0">
      <rect x="0.75" y="0.75" width="12.5" height="12.5" strokeWidth="1.5" className={`${fills[fill]} stroke-ink`} />
      {fill === "card" ? <path d="M5.5 1.5h3v11h-3z" className="fill-tape" /> : null}
    </svg>
  );
}

const label = 24;
const shelf = 4;
const gate = 22;
const floorLine = 5;
const drop = 9;

/**
 * Orders wait on the shelf, pass through a worker's gate and stack up on the
 * floor. This is the end, so the shelf and the gates are empty.
 */
function Still({
  stage,
  created,
  timedOut,
  className,
}: {
  stage: Stage;
  created: number;
  timedOut: number;
  className: string;
}) {
  const width = workers * stage.bay;
  const gateTop = label + shelf / 2;
  const floor = label + shelf + gate + 10 + stackHeight(stage, 25);
  const below = floor + floorLine + drop;
  // Both scenes keep the same height, so an empty space below reads as "none".
  const height = below + stackHeight(stage, 12);
  const up = perBay(created).flatMap((n, bay) => stack(stage, bay, n, floor - 1, "up"));
  const down = perBay(timedOut).flatMap((n, bay) => stack(stage, bay, n, below, "down"));
  const middles = Array.from({ length: workers }, (_, i) => (i + 0.5) * stage.bay);

  return (
    <svg aria-hidden="true" viewBox={`0 0 ${width} ${height}`} className={`block w-full ${className}`}>
      <text x="0" y={label - 9} className="fill-ink text-[15px]">
        {workers} workers
      </text>
      <path d={`M0 ${label}h${width}v${shelf}h${-width}z`} className="fill-ink" />
      <path
        d={middles.map((x) => `M${x - gate / 2} ${gateTop}v${gate}h${gate}v${-gate}`).join("")}
        className="fill-none stroke-ink"
        strokeWidth="2"
      />
      {middles.map((x, i) => (
        <text key={x} x={x} y={gateTop + gate - 5.5} textAnchor="middle" className="fill-ink text-[13px] font-semibold">
          {i + 1}
        </text>
      ))}
      <path d={squares(up, stage.size, 0.5)} className="fill-white stroke-ink" strokeWidth="1" />
      <path d={tapes(up, stage.size)} className="fill-blue/35" />
      <path d={`M0 ${floor}h${width}v${floorLine}h${-width}z`} className="fill-ink" />
      {down.length > 0 ? <path d={squares(down, stage.size, 0)} className="fill-ink" /> : null}
    </svg>
  );
}

/** One path for a whole pile. The inset leaves room for the outline. */
function squares(points: Point[], size: number, inset: number): string {
  const side = size - 2 * inset;
  return points
    .map(({ x, y }) => `M${round(x + inset)} ${round(y + inset)}h${side}v${side}h${-side}z`)
    .join("");
}

function tapes(points: Point[], size: number): string {
  const width = size > 12 ? 3 : 2.5;
  return points
    .map(({ x, y }) => `M${round(x + (size - width) / 2)} ${round(y + 1)}h${width}v${size - 2}h${-width}z`)
    .join("");
}

function round(n: number): number {
  return Math.round(n * 100) / 100;
}
