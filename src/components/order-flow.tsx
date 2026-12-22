import type { ReactNode } from "react";

const description =
  "A channel sends an order by webhook. The system stores it exactly as it arrived, puts it on a RabbitMQ queue and answers, so the sender can go. After that, a worker creates the order and it shows up on the dashboard. If creating it fails, the system tries again up to three times. Then it marks the order as failed, and a person retries it from the dashboard.";

/** How an order travels. Side by side on a laptop, top to bottom on a phone. */
export function OrderFlow() {
  return (
    <div role="img" aria-label={description}>
      <Wide />
      <Tall />
    </div>
  );
}

function Wide() {
  return (
    <svg aria-hidden="true" viewBox="0 0 1200 356" className="hidden w-full xl:block">
      <Arrowhead id="wide" />
      <text x="0" y="18" className="fill-ink text-[17px] font-semibold">
        While the sender waits
      </text>
      <text x="826" y="18" className="fill-ink text-[17px] font-semibold">
        After the sender has gone
      </text>
      <path d="M799 0V356" className="stroke-ink" strokeWidth="2.5" strokeDasharray="9 8" />

      {["Channel A", "Channel B", "Channel C"].map((name, i) => (
        <Box key={name} x={0} y={92 + i * 42} w={132} h={34}>
          <text x="16" y="22.5" className="fill-ink text-[16px]">
            {name}
          </text>
        </Box>
      ))}
      <Line d="M140 151H262" to="wide" />
      <text x="152" y="141" className="fill-ink text-[15px]">
        webhook
      </text>

      <Parcels x={286} floor={104} count={1} />
      <Box x={270} y={104} w={212} h={94}>
        <Lines title="Store the order" text={["exactly as it arrived"]} />
      </Box>
      <Line d="M490 151H540" to="wide" />

      <Parcels x={560} floor={104} count={6} />
      <Box x={548} y={104} w={212} h={94}>
        <Lines title="Queue it" text={["in RabbitMQ"]} />
      </Box>
      <Line d="M768 151H840" to="wide" />

      <Line d="M654 206V262H66V226" to="wide" />
      <text x="84" y="286" className="fill-ink text-[16px]">
        &ldquo;Got it.&rdquo; The sender can go.
      </text>

      <Box x={848} y={104} w={150} h={94}>
        <Lines title="Create it" text={["a moment later,", "by a worker"]} />
      </Box>
      <Line d="M1006 151H1042" to="wide" />
      <Parcels x={1066} floor={104} count={1} created />
      <Box x={1050} y={104} w={150} h={94}>
        <Lines title="Order ready" text={["on the", "dashboard"]} />
      </Box>

      <Line d="M900 206V254" to="wide" />
      <Line d="M946 254V206" to="wide" />
      <Box x={848} y={262} w={150} h={94}>
        <Lines title="It failed?" text={["Try again, up", "to 3 times"]} />
      </Box>
      <Line d="M1006 309H1042" to="wide" />
      <Box x={1050} y={262} w={150} h={94} dark>
        <Lines title="Still failed?" text={["A person", "retries it"]} dark />
      </Box>
    </svg>
  );
}

function Tall() {
  return (
    <svg aria-hidden="true" viewBox="0 0 328 760" className="w-full max-w-[26rem] xl:hidden">
      <Arrowhead id="tall" />
      <text x="0" y="16" className="fill-ink text-[16px] font-semibold">
        While the sender waits
      </text>
      {["Channel A", "Channel B", "Channel C"].map((name, i) => (
        <Box key={name} x={i * 112} y={30} w={104} h={34}>
          <text x="52" y="22.5" textAnchor="middle" className="fill-ink text-[15px]">
            {name}
          </text>
        </Box>
      ))}
      <Line d="M172 72V148" to="tall" />
      <text x="160" y="102" textAnchor="end" className="fill-ink text-[15px]">
        webhook
      </text>

      <Parcels x={16} floor={156} count={1} />
      <Box x={0} y={156} w={208} h={76}>
        <Lines title="Store the order" text={["exactly as it arrived"]} />
      </Box>
      <Line d="M172 240V304" to="tall" />

      <Parcels x={16} floor={312} count={4} />
      <Box x={0} y={312} w={208} h={76}>
        <Lines title="Queue it" text={["in RabbitMQ"]} />
      </Box>
      <Line d="M216 350H284V72" to="tall" />
      <text x="216" y="172" className="fill-ink text-[15px]">
        <tspan x="272" textAnchor="end">
          &ldquo;Got it.&rdquo;
        </tspan>
      </text>

      <path d="M0 420H328" className="stroke-ink" strokeWidth="2.5" strokeDasharray="9 8" />
      <text x="120" y="446" className="fill-ink text-[16px] font-semibold">
        After the sender has gone
      </text>
      <Line d="M74 396V472" to="tall" />

      <Box x={0} y={480} w={148} h={94}>
        <Lines title="Create it" text={["a moment later,", "by a worker"]} />
      </Box>
      <Line d="M156 512H172" to="tall" />
      <Line d="M172 542H156" to="tall" />
      <Box x={180} y={480} w={148} h={94}>
        <Lines title="It failed?" text={["Try again, up", "to 3 times"]} />
      </Box>
      <Line d="M104 582V658" to="tall" />
      <Line d="M254 582V658" to="tall" />
      <Parcels x={16} floor={666} count={1} created />
      <Box x={0} y={666} w={148} h={94}>
        <Lines title="Order ready" text={["on the", "dashboard"]} />
      </Box>
      <Box x={180} y={666} w={148} h={94} dark>
        <Lines title="Still failed?" text={["A person", "retries it"]} dark />
      </Box>
    </svg>
  );
}

type BoxProps = { x: number; y: number; w: number; h: number; dark?: boolean; children: ReactNode };

function Box({ x, y, w, h, dark, children }: BoxProps) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        x="1.25"
        y="1.25"
        width={w - 2.5}
        height={h - 2.5}
        strokeWidth="2.5"
        className={`stroke-ink ${dark ? "fill-ink" : "fill-white"}`}
      />
      {children}
    </g>
  );
}

function Lines({ title, text, dark }: { title: string; text: string[]; dark?: boolean }) {
  const fill = dark ? "fill-white" : "fill-ink";
  return (
    <text x="16" y="32" className={`${fill} text-[15px]`}>
      <tspan className="text-[17px] font-semibold">{title}</tspan>
      {text.map((line, i) => (
        <tspan key={line} x="16" dy={i === 0 ? 23 : 19}>
          {line}
        </tspan>
      ))}
    </text>
  );
}

/** Small parcels standing on a box. White ones have been created. */
function Parcels({ x, floor, count, created }: { x: number; floor: number; count: number; created?: boolean }) {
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

function Line({ d, to }: { d: string; to: string }) {
  return (
    <path d={d} className="fill-none stroke-ink" strokeWidth="2.5" markerEnd={`url(#${to})`} />
  );
}

function Arrowhead({ id }: { id: string }) {
  return (
    <marker id={id} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
      <path d="M0 0L10 5L0 10z" className="fill-ink" />
    </marker>
  );
}
