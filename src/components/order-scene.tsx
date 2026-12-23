import { memo, type RefObject } from "react";
import { rules, type Step } from "@/lib/simulation";
import { narrowStage, Places, wideStage, type Point, type Stage } from "@/lib/stage";

type Counter = { label: string; value: number; parcel?: keyof typeof fills };

type OrderSceneProps = {
  title: string;
  /** What the scene shows, for people who can't see it. */
  description: string;
  /** The box around the scene. The moving parcels are drawn on the canvas in it. */
  box: RefObject<HTMLDivElement | null>;
  /** Shows how this run ends, without a canvas. */
  still?: Step[];
  /** The workers have crashed, so their gates are closed. */
  closed: boolean;
  counters: Counter[];
};

/** A scene this wide shows the wide stage. The class names below use the same number. */
export const wideFrom = 448;

/** One side of the order demo: a title, the scene and its counters. */
export function OrderScene({ title, description, box, still, closed, counters }: OrderSceneProps) {
  return (
    <figure className="lg:row-span-3 lg:grid lg:grid-rows-subgrid">
      <figcaption className="display self-end text-[1.1875rem] sm:text-[1.3125rem]">{title}</figcaption>
      <div ref={box} role="img" aria-label={description} className="@container relative mt-4">
        <Backdrop stage={narrowStage} still={still} closed={closed} className="@min-[448px]:hidden" />
        <Backdrop stage={wideStage} still={still} closed={closed} className="@max-[448px]:hidden" />
        <canvas className="absolute top-0 left-0 w-full" />
      </div>
      <dl className="grid grid-cols-[1fr_1.15fr_1fr] border-t-4 border-ink sm:grid-cols-3">
        {counters.map(({ label, value, parcel }) => (
          <div key={label} className="flex flex-col-reverse pt-3">
            <dt className="flex items-center gap-1.5 text-[0.875rem] whitespace-nowrap sm:text-base">
              {parcel ? <Key parcel={parcel} /> : null}
              {label}
            </dt>
            <dd className="display text-[2.25rem] tabular-nums sm:text-[2.75rem]">{value}</dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}

const fills = { waiting: "fill-card", created: "fill-white", timedOut: "fill-ink" };

/** A small parcel beside a counter, so the counters explain the colours. */
function Key({ parcel }: { parcel: keyof typeof fills }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 14 14" className="size-3.5 shrink-0">
      <rect x="0.75" y="0.75" width="12.5" height="12.5" strokeWidth="1.5" className={`${fills[parcel]} stroke-ink`} />
      {parcel === "waiting" ? <path d="M5.5 1.5h3v11h-3z" className="fill-tape" /> : null}
    </svg>
  );
}

type BackdropProps = { stage: Stage; still?: Step[]; closed: boolean; className: string };

/** The shelf, the 8 gates and the floor. Without a canvas, also the parcels. */
const Backdrop = memo(function Backdrop({ stage, still, closed, className }: BackdropProps) {
  const { width, line, shelf, gates, gate, gateLeft, floor, ground } = stage;
  return (
    <svg aria-hidden="true" viewBox={`0 0 ${width} ${ground}`} className={`block w-full ${className}`}>
      <path d={`M0 ${shelf}h${width}v${line}H0zM0 ${floor}h${width}v${line}H0z`} className="fill-ink" />
      {Array.from({ length: rules.workers }, (_, worker) => (
        <g key={worker} transform={`translate(${gateLeft(worker)} ${gates})`}>
          <path
            d={`M1 0v${gate - 1}h${gate - 2}V0`}
            strokeWidth="2"
            className={closed ? "fill-ink stroke-ink" : "fill-none stroke-ink"}
          />
          {closed ? (
            <path d={slats(gate)} strokeWidth="1.5" className="stroke-blue" />
          ) : (
            <text x={gate / 2} y={gate / 2 + 4} textAnchor="middle" className="fill-ink text-[12px] font-semibold">
              {worker + 1}
            </text>
          )}
        </g>
      ))}
      {still ? <Still stage={stage} steps={still} /> : null}
    </svg>
  );
});

/** The lines of a closed roller shutter. */
function slats(gate: number): string {
  const lines = [4, 8, 12, 16].filter((y) => y < gate - 3);
  return lines.map((y) => `M3 ${y}h${gate - 6}`).join("");
}

/**
 * Where every parcel ends up. Each column of parcels is one dashed line, which
 * keeps the page small. It is drawn as the outlines, the boxes and the tape.
 */
function Still({ stage, steps }: { stage: Stage; steps: Step[] }) {
  const { cell, size, floor, ground } = stage;
  const places = new Places(stage);
  const parcels = new Map<number, Point>();
  for (const step of steps) {
    for (const { order, to } of places.follow(step)) parcels.set(order, to);
  }

  // The highest parcel in each column.
  const tops = { created: new Map<number, number>(), timedOut: new Map<number, number>() };
  for (const { x, y } of parcels.values()) {
    const top = y < floor ? tops.created : tops.timedOut;
    top.set(x, Math.min(y, top.get(x) ?? y));
  }
  const lines = (top: Map<number, number>, bottom: number) =>
    [...top].map(([x, y]) => `M${x + size / 2} ${bottom}V${y}`).join("");
  const created = lines(tops.created, floor);
  const timedOut = lines(tops.timedOut, ground);

  const outlines = `${size} ${cell - size}`;
  const insides = `0 1 ${size - 2} ${cell - size + 1}`;
  return (
    <>
      <path d={created + timedOut} strokeWidth={size} strokeDasharray={outlines} className="stroke-ink" />
      <path d={created} strokeWidth={size - 2} strokeDasharray={insides} className="stroke-white" />
      <path d={created} strokeWidth={size / 5} strokeDasharray={insides} className="stroke-blue/35" />
    </>
  );
}
