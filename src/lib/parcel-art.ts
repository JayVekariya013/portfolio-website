/**
 * The row of parcels, as an SVG string. The pages and the link preview images
 * use the same drawing.
 *
 * The colours mean the same as in the order demo: cardboard is waiting and
 * white is created.
 */
export const colours = {
  white: "#ffffff",
  ink: "#0a0d14",
  blue: "#4f9cf9",
  card: "#f3cf96",
  tape: "#c98f3f",
} as const;

export type ParcelState = "waiting" | "created";

const paint: Record<ParcelState, { box: string; tape: string }> = {
  waiting: { box: colours.card, tape: colours.tape },
  created: { box: colours.white, tape: colours.blue },
};

type Box = {
  w: number;
  h: number;
  /** Stands on the box before it, this far in from that box's left edge. */
  onTop?: number;
  tape?: "down" | "across";
  mark?: "label" | "up";
};

const gap = 14;
const rowHeight = 132;
const rowMargin = 4;

const boxes: Box[] = [
  { w: 96, h: 96, tape: "down", mark: "label" },
  { w: 64, h: 56, tape: "down" },
  { w: 136, h: 72, tape: "down", mark: "up" },
  { w: 76, h: 116, tape: "down", mark: "label" },
  { w: 92, h: 60, tape: "across" },
  { w: 60, h: 52, onTop: 14, tape: "down" },
  { w: 112, h: 88, tape: "down" },
  { w: 72, h: 72, tape: "down", mark: "label" },
  { w: 88, h: 104, tape: "across", mark: "up" },
  { w: 128, h: 60, tape: "down", mark: "label" },
  { w: 56, h: 48, onTop: 54, tape: "down" },
  { w: 68, h: 68, tape: "down" },
  { w: 104, h: 84, tape: "down", mark: "up" },
];

function drawBox({ box, x, floor }: Placed, state: ParcelState): string {
  const { box: fill, tape } = paint[state];
  const y = floor - box.h;
  const { w, h } = box;
  const out: string[] = [];

  out.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`);
  if (box.tape === "down") {
    out.push(`<path d="M${x + w / 2 - 8} ${y}h16v${h}h-16z" fill="${tape}"/>`);
  }
  if (box.tape === "across") {
    out.push(`<path d="M${x} ${y + 18}h${w}v16h${-w}z" fill="${tape}"/>`);
  }
  if (box.mark === "label") {
    // A shipping label: a white sticker with two lines and a short barcode.
    const lx = x + 10;
    const ly = y + h - 38;
    out.push(
      `<path d="M${lx} ${ly}h38v28h-38z" fill="${colours.white}" stroke="${colours.ink}" stroke-width="2"/>`,
      `<path d="M${lx + 6} ${ly + 8}h26M${lx + 6} ${ly + 14}h16" stroke="${colours.ink}" stroke-width="2.5"/>`,
      `<path d="M${lx + 7} ${ly + 18}v6m4-6v6m3-6v6m5-6v6m3-6v6m5-6v6" stroke="${colours.ink}" stroke-width="2"/>`,
    );
  }
  if (box.mark === "up") {
    // "This way up": two arrows over a line.
    const ax = x + w - 34;
    const ay = y + h - 40;
    out.push(
      `<path d="M${ax} ${ay + 9}l6-8 6 8M${ax + 6} ${ay + 2}v20M${ax + 14} ${ay + 9}l6-8 6 8M${ax + 20} ${ay + 2}v20M${ax} ${ay + 28}h26" fill="none" stroke="${colours.ink}" stroke-width="2.75"/>`,
    );
  }
  out.push(
    `<rect x="${x + 1.5}" y="${y + 1.5}" width="${w - 3}" height="${h - 3}" fill="none" stroke="${colours.ink}" stroke-width="3"/>`,
  );
  return out.join("");
}

type Placed = { box: Box; x: number; floor: number };

const placed: Placed[] = [];
for (const box of boxes) {
  const last = placed.at(-1);
  if (box.onTop !== undefined && last) {
    // Overlap by the outline, so the two boxes share one line.
    placed.push({ box, x: last.x + box.onTop, floor: last.floor - last.box.h + 3 });
  } else {
    const ground = placed.filter((p) => p.floor === rowHeight).at(-1);
    placed.push({ box, x: ground ? ground.x + ground.box.w + gap : 0, floor: rowHeight });
  }
}

/** One tile of the row. It repeats from side to side without a seam. */
export const rowSize = {
  width: placed.reduce((end, p) => Math.max(end, p.x + p.box.w), 0) + gap,
  // The empty strip at the bottom keeps the floor line off the edge of the
  // tile. Without it, browsers smear that line along the top of the row.
  height: rowHeight + rowMargin,
};

export function parcelRow(state: ParcelState): string {
  const body = placed.map((p) => drawBox(p, state)).join("");
  const { width, height } = rowSize;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${body}</svg>`;
}

export function svgUrl(svg: string): string {
  return `data:image/svg+xml,${encodeURIComponent(svg)
    .replace(/%20/g, " ")
    .replace(/%3D/g, "=")
    .replace(/%3A/g, ":")
    .replace(/%2F/g, "/")
    .replace(/%22/g, "'")}`;
}
