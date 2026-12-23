import { Arrowhead, Box, Line, Lines, Note } from "./diagram";

const description =
  "Sample data. A customer places one order with a mug and a tray from seller A and a lamp from seller B, and pays 1,980. The platform splits the order by seller, takes out the margin and adds up the amounts again. Seller A sees only the mug and the tray, worth 800. Seller B sees only the lamp, worth 1,000. The margin of 180 stays with the client.";

const work = ["1. One part per seller", "2. Take out the margin", "3. Add it up again"];

/** One order with products from two sellers, before and after the platform splits it. */
export function OrderSplit() {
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
      <Items x={16} floor={86} sellers={["A", "A", "B"]} />
      <Receipt
        x={0}
        y={86}
        w={336}
        title="One order"
        rows={[
          ["Mug, seller A", "330"],
          ["Tray, seller A", "550"],
          ["Lamp, seller B", "1,100"],
        ]}
        total={["The customer pays", "1,980"]}
      />
      <Line d="M344 172H468" head="wide" />

      <Box x={476} y={114} w={228} h={116}>
        <Lines title="Split the order" text={work} />
      </Box>
      <Line d="M590 238V286" head="wide" />
      <Note x={476} y={312} lines={["The margin, 180,", "stays with the client"]} />

      <Line d="M712 172H784V108H856" head="wide" />
      <Line d="M784 172V290H856" head="wide" />
      <Items x={880} floor={40} sellers={["A", "A"]} />
      <Receipt
        x={864}
        y={40}
        w={336}
        title="What seller A sees"
        rows={[
          ["Mug", "300"],
          ["Tray", "500"],
        ]}
        total={["Total", "800"]}
      />
      <Items x={880} floor={236} sellers={["B"]} />
      <Receipt x={864} y={236} w={336} title="What seller B sees" rows={[["Lamp", "1,000"]]} total={["Total", "1,000"]} />
    </svg>
  );
}

function Tall() {
  return (
    <svg aria-hidden="true" viewBox="0 0 328 556" className="w-full max-w-[26rem] xl:hidden">
      <Arrowhead id="tall" />
      <Items x={16} floor={34} sellers={["A", "A", "B"]} />
      <Receipt
        x={0}
        y={34}
        w={328}
        title="One order"
        rows={[
          ["Mug, seller A", "330"],
          ["Tray, seller A", "550"],
          ["Lamp, seller B", "1,100"],
        ]}
        total={["The customer pays", "1,980"]}
      />
      <Line d="M104 199V233" head="tall" />

      <Box x={0} y={241} w={200} h={112}>
        <Lines title="Split the order" text={work} />
      </Box>
      <Line d="M208 297H230" head="tall" />
      <Note x={240} y={273} lines={["The margin,", "180, stays", "with the", "client"]} />

      <Line d="M124 361V416" head="tall" />
      <Line d="M178 361V386H274V416" head="tall" />
      <Items x={16} floor={424} sellers={["A", "A"]} />
      <Receipt
        x={0}
        y={424}
        w={158}
        title="Seller A sees"
        rows={[
          ["Mug", "300"],
          ["Tray", "500"],
        ]}
        total={["Total", "800"]}
      />
      <Items x={186} floor={424} sellers={["B"]} />
      <Receipt x={170} y={424} w={158} title="Seller B sees" rows={[["Lamp", "1,000"]]} total={["Total", "1,000"]} />
    </svg>
  );
}

type Row = [name: string, amount: string];
type ReceiptProps = { x: number; y: number; w: number; title: string; rows: Row[]; total: Row };

/** A box with one line for each product and a total under a rule. */
function Receipt({ x, y, w, title, rows, total }: ReceiptProps) {
  const rule = 44 + rows.length * 25;
  return (
    <Box x={x} y={y} w={w} h={rule + 38}>
      <text x="16" y="30" className="fill-ink text-[17px] font-semibold">
        {title}
      </text>
      {[...rows, total].map(([name, amount], i) => {
        const last = i === rows.length;
        const line = last ? rule + 24 : 57 + i * 25;
        return (
          <g key={name} className={`fill-ink text-[15px] ${last ? "font-semibold" : ""}`}>
            <text x="16" y={line}>
              {name}
            </text>
            <text x={w - 16} y={line} textAnchor="end">
              {amount}
            </text>
          </g>
        );
      })}
      <path d={`M16 ${rule}H${w - 16}`} className="stroke-ink" strokeWidth="1.5" />
    </Box>
  );
}

/** One parcel for each product, with the letter of its seller on it. */
function Items({ x, floor, sellers }: { x: number; floor: number; sellers: string[] }) {
  const side = 34;
  return sellers.map((seller, i) => (
    <g key={i} transform={`translate(${x + i * 38} ${floor - side + 2.5})`}>
      <rect x="1.25" y="1.25" width={side - 2.5} height={side - 2.5} strokeWidth="2.5" className="fill-card stroke-ink" />
      <text x={side / 2} y="22.5" textAnchor="middle" className="fill-ink text-[15px] font-semibold">
        {seller}
      </text>
    </g>
  ));
}
