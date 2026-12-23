import type { ReactNode } from "react";

/** The parts that every diagram on the site is drawn with. */

type BoxProps = {
  x: number;
  y: number;
  w: number;
  h: number;
  fill?: "white" | "card" | "ink";
  /** A dashed outline, for something that exists but is switched off. */
  dashed?: boolean;
  children?: ReactNode;
};

const fills = { white: "fill-white", card: "fill-card", ink: "fill-ink" };

/** What is inside is placed from the top left corner of the box. */
export function Box({ x, y, w, h, fill = "white", dashed, children }: BoxProps) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        x="1.25"
        y="1.25"
        width={w - 2.5}
        height={h - 2.5}
        strokeWidth="2.5"
        strokeDasharray={dashed ? "7 6" : undefined}
        className={`stroke-ink ${fills[fill]}`}
      />
      {children}
    </g>
  );
}

/** A title and a few short lines, for inside a box. */
export function Lines({ title, text = [], dark }: { title: string; text?: string[]; dark?: boolean }) {
  return (
    <text x="16" y="32" className={`${dark ? "fill-white" : "fill-ink"} text-[15px]`}>
      <tspan className="text-[17px] font-semibold">{title}</tspan>
      {text.map((line, i) => (
        <tspan key={line} x="16" dy={i === 0 ? 23 : 19}>
          {line}
        </tspan>
      ))}
    </text>
  );
}

/** A few short lines beside a box or an arrow. */
export function Note({ x, y, lines, end }: { x: number; y: number; lines: string[]; end?: boolean }) {
  return (
    <text x={x} y={y} textAnchor={end ? "end" : "start"} className="fill-ink text-[15px]">
      {lines.map((line, i) => (
        <tspan key={line} x={x} dy={i === 0 ? 0 : 19}>
          {line}
        </tspan>
      ))}
    </text>
  );
}

/** Small parcels standing on a box. White ones have been created. */
export function Parcels({ x, floor, count, created }: { x: number; floor: number; count: number; created?: boolean }) {
  const side = 28;
  return Array.from({ length: count }, (_, i) => (
    <g key={i} transform={`translate(${x + i * 32} ${floor - side + 2})`}>
      <rect
        x="1.25"
        y="1.25"
        width={side - 2.5}
        height={side - 2.5}
        strokeWidth="2.5"
        className={`stroke-ink ${created ? "fill-white" : "fill-card"}`}
      />
      <path d={`M11 2.5h6v${side - 5}h-6z`} className={created ? "fill-blue" : "fill-tape"} />
    </g>
  ));
}

/** An arrow. `head` is the id of an arrowhead in the same drawing. */
export function Line({ d, head }: { d: string; head: string }) {
  return <path d={d} className="fill-none stroke-ink" strokeWidth="2.5" markerEnd={`url(#${head})`} />;
}

export function Arrowhead({ id }: { id: string }) {
  return (
    <marker id={id} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
      <path d="M0 0L10 5L0 10z" className="fill-ink" />
    </marker>
  );
}
