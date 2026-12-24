/** Drawings for the big parcel on the hire page. All of them are decoration. */

/** Two of the four flaps stand out to the sides, and you look into the box between them. */
export function OpenTop() {
  return (
    <div aria-hidden="true" className="-mx-[34px] flex h-[26px] lg:-mx-15 lg:h-[46px]">
      <Corner />
      <div className="h-[calc(73.9%+1.5px)] grow self-end border-y-[3px] border-ink bg-tape" />
      <Corner className="-scale-x-100" />
    </div>
  );
}

function Corner({ className = "" }: { className?: string }) {
  const line = { strokeWidth: 3, strokeLinejoin: "round", vectorEffect: "non-scaling-stroke" } as const;
  return (
    <svg viewBox="0 0 96 46" className={`h-full shrink-0 overflow-visible stroke-ink ${className}`}>
      <path d="M96 44.5H61.5L96 12" className="fill-tape" {...line} />
      <path d="M61.5 44.5L96 12 40 1.5 3 30z" className="fill-card" {...line} />
    </svg>
  );
}

/** Code 39 for "201", so a scanner can read it. 1 is a wide bar or gap, 0 a narrow one. */
const code = ["010010100", "001100001", "000110100", "100100001", "010010100"].join("0");
const bars: string[] = [];
let width = 0;
[...code].forEach((size, i) => {
  const w = size === "1" ? 5 : 2;
  if (i % 2 === 0) bars.push(`M${width} 0h${w}v40h${-w}z`);
  width += w;
});

export function Barcode({ className }: { className: string }) {
  return (
    <svg viewBox={`0 0 ${width} 40`} preserveAspectRatio="none" aria-hidden="true" className={`w-[150px] ${className}`}>
      <path d={bars.join("")} className="fill-current" />
    </svg>
  );
}

export function ThisWayUp({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 30 32" aria-hidden="true" className={className}>
      <path
        d="M1 10l6-8 6 8M7 3v20M17 10l6-8 6 8M23 3v20M1 29h28"
        strokeWidth="2.4"
        className="fill-none stroke-current"
      />
    </svg>
  );
}
