import { pipelineSteps } from "@/lib/pipeline-steps";
import { Arrowhead, Box, Line, Note } from "./diagram";

const description =
  "Fourteen steps in a loop. The first four are research, hooks, topic and script. In step five, the fact check, the model searches the web before it judges a claim. A serious problem sends the script back, up to three times. Then come style and video. In step eight, the frame check, a second model session looks at frames, and broken scenes are fixed before the final render. After that come the cover, an approval step that is switched off right now, and publishing, which looks on the channel before it tries an upload again. Then come replies, analytics, which scores each video after 3, 7 and 28 days, and rules, which come from patterns that repeat for two weeks. The rules go into later videos.";

/** How a video is made. A loop on a laptop, a list from top to bottom on a phone. */
export function PipelineFlow() {
  return (
    <div role="img" aria-label={description}>
      <Wide />
      <Tall />
    </div>
  );
}

function Wide() {
  const w = 132;
  const h = 68;
  const pitch = 178;

  return (
    <svg aria-hidden="true" viewBox="0 0 1200 352" className="hidden w-full xl:block">
      <Arrowhead id="wide" />
      {pipelineSteps.map(({ name, mark }, i) => {
        // Seven steps to the right, then seven back to the left.
        const toRight = i < 7;
        const x = (toRight ? i : 13 - i) * pitch;
        const y = toRight ? 84 : 236;
        const [from, to] = toRight ? [x + w + 8, x + pitch - 8] : [x - 8, x + w - pitch + 8];
        return (
          <g key={name}>
            <Box x={x} y={y} w={w} h={h} fill={mark === "check" ? "card" : "white"} dashed={mark === "off"}>
              <text x="16" y="26" className={`${mark === "off" ? "fill-grey" : "fill-ink"} text-[14px]`}>
                {i + 1}
                <tspan x="16" dy="24" className="text-[17px] font-semibold">
                  {name}
                </tspan>
              </text>
            </Box>
            {i === 6 || i === 13 ? null : <Line d={`M${from} ${y + h / 2}H${to}`} head="wide" />}
          </g>
        );
      })}

      <Line d="M778 76V52H600V76" head="wide" />
      <Note x={514} y={34} lines={["A serious problem sends the script back, up to 3 times"]} />
      <Note x={712} y={178} lines={["Searches the web", "before it judges"]} />

      <Line d="M1110 160V228" head="wide" />
      <Line d="M1158 228V160" head="wide" />
      <Note x={1094} y={190} lines={["Broken scenes are fixed", "before the final render"]} end />
      <Note x={1068} y={328} lines={["A second session", "looks at frames"]} />

      <Note x={712} y={328} lines={["Switched off", "right now"]} />
      <Note x={534} y={328} lines={["Looks on the channel", "before it tries again"]} />
      <Note x={178} y={328} lines={["Scores after 3, 7", "and 28 days"]} />
      <Note x={0} y={328} lines={["From patterns that", "repeat for 2 weeks"]} />

      <Line d="M66 228V160" head="wide" />
      <Note x={84} y={190} lines={["Rules go into", "later videos"]} />
    </svg>
  );
}

function Tall() {
  const left = 26;
  const w = 142;
  const h = 48;
  /** The middle of a step, counted from 1 like the numbers in the drawing. */
  const middle = (step: number) => (step - 0.5) * h + 1.25;

  return (
    <svg aria-hidden="true" viewBox="0 0 328 676" className="w-full max-w-[26rem] xl:hidden">
      <Arrowhead id="tall" />
      {pipelineSteps.map(({ name, mark }, i) => (
        <Box key={name} x={left} y={i * h} w={w} h={h + 2.5} fill={mark === "check" ? "card" : "white"}>
          <text x="13" y="30.5" className={`${mark === "off" ? "fill-grey" : "fill-ink"} text-[14px]`}>
            {i + 1}
            <tspan x="38" className="text-[16px] font-semibold">
              {name}
            </tspan>
          </text>
        </Box>
      ))}

      <Line d={`M176 ${middle(5)}H190V${middle(4)}H176`} head="tall" />
      <Note x={202} y={middle(4) + 11} lines={["Serious problem?", "Script goes back,", "up to 3 times"]} />

      <Line d={`M176 ${middle(8)}H190V${middle(7)}H176`} head="tall" />
      <Note x={202} y={middle(7) + 11} lines={["Broken scenes", "are fixed before", "the final render"]} />

      <Note x={184} y={middle(10) + 5} lines={["Switched off for now"]} />
      <Note x={184} y={middle(11) - 4} lines={["Looks on the channel", "before it tries again"]} />
      <Note x={184} y={middle(13) - 4} lines={["Scores after 3, 7", "and 28 days"]} />
      <Note x={184} y={middle(14) + 5} lines={["Go into later videos"]} />
      <Line d={`M18 ${middle(14)}H6V${middle(1)}H18`} head="tall" />
    </svg>
  );
}
