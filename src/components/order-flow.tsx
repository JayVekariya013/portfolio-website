import type { ReactNode } from "react";

const description =
  "A channel sends an order by webhook. The system stores it exactly as it arrived and answers, so the sender can go. After that, the order waits on a RabbitMQ queue until a worker creates it, and it shows up on the dashboard. If creating it fails, the system tries again up to three times. Then it marks the order as failed, and a person retries it from the dashboard.";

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
      <text x="520" y="18" className="fill-ink text-[17px] font-semibold">
        After the sender has gone
      </text>
      <path d="M494 0V356" className="stroke-ink" strokeWidth="2.5" strokeDasharray="9 8" />

      {["Channel A", "Channel B", "Channel C"].map((name, i) => (
        <Box key={name} x={0} y={92 + i * 42} w={132} h={34}>
          <text x="16" y="22.5" className="fill-ink text-[16px]">
            {name}
          </text>
        </Box>
      ))}
      <Line d="M140 151H232" to="wide" />
      <text x="148" y="141" className="fill-ink text-[15px]">
        webhook
      </text>

      <Parcels x={256} floor={104} count={1} />
      <Box x={240} y={104} w={200} h={94}>
        <Lines title="Store the order" text={["exactly as it arrived"]} />
      </Box>
      <Line d="M340 206V262H66V226" to="wide" />
      <text x="84" y="286" className="fill-ink text-[16px]">
        &ldquo;Got it.&rdquo; The sender can go.
      </text>
      <Line d="M448 151H540" to="wide" />

      <Parcels x={560} floor={104} count={6} />
      <Box x={548} y={104} w={212} h={94}>
        <Lines title="Queue it" text={["in RabbitMQ"]} />
      </Box>
      <Line d="M768 151H806" to="wide" />

      <Box x={814} y={104} w={164} h={94}>
        <Lines title="Create it" text={["a moment later,", "by a worker"]} />
      </Box>
      <Line d="M986 151H1024" to="wide" />
      <Parcels x={1048} floor={104} count={1} created />
      <Box x={1032} y={104} w={168} h={94}>
        <Lines title="Order ready" text={["on the", "dashboard"]} />
      </Box>

      <Line d="M872 206V254" to="wide" />
      <Line d="M920 254V206" to="wide" />
      <Box x={814} y={262} w={164} h={94}>
        <Lines title="It failed?" text={["Try again, up", "to 3 times"]} />
      </Box>
      <Line d="M986 309H1024" to="wide" />
      <Box x={1032} y={262} w={168} h={94} dark>
        <Lines title="Still failed?" text={["A person", "retries it"]} dark />
      </Box>
    </svg>
  );
}

function Tall() {
  return (
    <svg aria-hidden="true" viewBox="0 0 328 770" className="w-full max-w-[26rem] xl:hidden">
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
      <Line d="M216 194H284V72" to="tall" />
      <text x="272" y="132" textAnchor="end" className="fill-ink text-[15px]">
        &ldquo;Got it.&rdquo;
      </text>

      <path d="M0 268H328" className="stroke-ink" strokeWidth="2.5" strokeDasharray="9 8" />
      <text x="190" y="294" className="fill-ink text-[16px] font-semibold">
        After the sender
        <tspan x="190" dy="20">
          has gone
        </tspan>
      </text>
      <Line d="M172 240V342" to="tall" />

      <Parcels x={16} floor={350} count={4} />
      <Box x={0} y={350} w={208} h={76}>
        <Lines title="Queue it" text={["in RabbitMQ"]} />
      </Box>
      <Line d="M74 434V482" to="tall" />

      <Box x={0} y={490} w={148} h={94}>
        <Lines title="Create it" text={["a moment later,", "by a worker"]} />
      </Box>
      <Line d="M156 522H172" to="tall" />
      <Line d="M172 552H156" to="tall" />
      <Box x={180} y={490} w={148} h={94}>
        <Lines title="It failed?" text={["Try again, up", "to 3 times"]} />
      </Box>
      <Line d="M104 592V668" to="tall" />
      <Line d="M254 592V668" to="tall" />
      <Parcels x={16} floor={676} count={1} created />
      <Box x={0} y={676} w={148} h={94}>
        <Lines title="Order ready" text={["on the", "dashboard"]} />
      </Box>
      <Box x={180} y={676} w={148} h={94} dark>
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
