"use client";

import { useEffect, useRef, useState } from "react";
import { OrderScene, wideFrom } from "@/components/order-scene";
import { Scene } from "@/lib/scene";
import { newTally, outcome, rules, simulate, type Step, type Tally } from "@/lib/simulation";
import { narrowStage, wideStage } from "@/lib/stage";

/** The demo runs at double speed. */
const speed = 2;

/** The same orders and the same workers, without and with a queue. */
const simulateBoth = (crash: boolean) => ({
  direct: simulate({ queue: false, crash }),
  queued: simulate({ queue: true, crash }),
});

type View = {
  direct: Tally;
  queued: Tally;
  /** The workers are down. */
  down: boolean;
  /** The line under the scenes. A second part is about the side with the queue. */
  line: string[];
};

/** Before the first run. */
const beginning: View = {
  direct: newTally(),
  queued: newTally(),
  down: false,
  line: ["8 workers are waiting for the first order."],
};

/** How the first run ends. The page starts with this, so it also works without JavaScript. */
const calm = simulateBoth(false);
const ending: View = {
  direct: outcome(calm.direct),
  queued: outcome(calm.queued),
  down: false,
  line: result(outcome(calm.direct), outcome(calm.queued)),
};

export function OrderDemo() {
  const [run, setRun] = useState<{ crash: boolean; pressed: boolean } | null>(null);
  const [view, setView] = useState(ending);
  const direct = useRef<HTMLDivElement>(null);
  const queued = useRef<HTMLDivElement>(null);

  // Play once when the first scene scrolls into view.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const observer = new IntersectionObserver(
      ([{ intersectionRatio }]) => {
        if (intersectionRatio >= 0.9) {
          setRun((run) => run ?? { crash: false, pressed: false });
          observer.disconnect();
        } else {
          setView((view) => (view === ending ? beginning : view));
        }
      },
      { threshold: 0.9 },
    );
    observer.observe(direct.current!);
    return () => observer.disconnect();
  }, []);

  // Play the run that was asked for.
  useEffect(() => {
    if (!run) return;
    const steps = simulateBoth(run.crash);
    let scenes: { direct: Scene; queued: Scene };
    let now = prefersReducedMotion() ? Infinity : 0;
    let last: number | undefined;
    let frame = 0;

    const draw = () => {
      const moving = [scenes.direct.show(now), scenes.queued.show(now)].includes(true);
      const tallies = { direct: { ...scenes.direct.tally }, queued: { ...scenes.queued.tally } };
      const down = run.crash && now >= rules.crash.from && now < rules.crash.to;
      const line = moving ? story(now, down) : result(tallies.direct, tallies.queued);
      setView({ ...tallies, down, line });
      return moving;
    };
    const next = (time: number) => {
      now += Math.min(time - (last ?? time), 50) * speed; // The run waits while its tab is hidden.
      last = time;
      if (draw()) frame = requestAnimationFrame(next);
    };
    const setUp = () => {
      scenes = {
        direct: setScene(direct.current!, steps.direct, rules.patience),
        queued: setScene(queued.current!, steps.queued),
      };
      draw();
    };

    setUp();
    frame = requestAnimationFrame(next);
    const resized = new ResizeObserver(setUp);
    resized.observe(direct.current!);
    return () => {
      cancelAnimationFrame(frame);
      resized.disconnect();
    };
  }, [run]);

  const button = "min-h-12 cursor-pointer border-2 border-ink px-5 font-semibold";
  const still = view === ending;
  return (
    <div className="on-blue">
      <div className="mt-4 grid items-center gap-x-12 gap-y-5 lg:grid-cols-2">
        <p className="measure">
          Both sides get the same orders and have the same 8 workers: the numbered gates.
        </p>
        <div className="needs-js flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setRun({ crash: false, pressed: true })}
            className={`${button} bg-ink text-white hover:bg-link`}
          >
            Send 200 orders
          </button>
          <button
            type="button"
            onClick={() => setRun({ crash: true, pressed: true })}
            className={`${button} hover:bg-ink hover:text-white`}
          >
            Send them and crash the workers
          </button>
        </div>
      </div>
      <div className="mt-8 grid gap-x-12 gap-y-8 lg:grid-cols-2 lg:gap-y-0">
        <OrderScene
          title="The sender waits for each order to be created"
          description="Orders wait on hold for one of 8 workers. After 5 seconds the sender gives up, and the parcel turns black and drops below the floor."
          box={direct}
          still={still ? calm.direct : undefined}
          closed={view.down}
          counters={[
            { label: "On hold", value: view.direct.waiting + view.direct.working, parcel: "waiting" },
            { label: "Created", value: view.direct.created, parcel: "created" },
            { label: "Timed out", value: view.direct.timedOut, parcel: "timedOut" },
          ]}
        />
        <OrderScene
          title="Each order is saved first, then queued"
          description="Every order is saved at once, then waits in the queue until one of 8 workers is free."
          box={queued}
          still={still ? calm.queued : undefined}
          closed={view.down}
          counters={[
            { label: "Saved", value: rules.orders - view.queued.coming },
            { label: "In the queue", value: view.queued.waiting + view.queued.working, parcel: "waiting" },
            { label: "Created", value: view.queued.created, parcel: "created" },
          ]}
        />
      </div>
      <p
        aria-live={run?.pressed ? "polite" : "off"}
        aria-atomic="true"
        className="display mt-8 grid min-h-[5lh] content-start gap-x-12 text-[1.25rem] leading-snug sm:min-h-[3lh] sm:text-[1.5rem] lg:min-h-[2lh] lg:grid-cols-2"
      >
        {view.line.map((part) => (
          <span key={part} className="only:lg:col-span-2">
            {part}{" "}
          </span>
        ))}
      </p>
    </div>
  );
}

const prefersReducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Makes the canvas fit its box and as sharp as the screen, with the stage that the page shows there. */
function setScene(box: HTMLDivElement, steps: Step[], patience?: number): Scene {
  const stage = box.clientWidth < wideFrom ? narrowStage : wideStage;
  const canvas = box.querySelector("canvas")!;
  canvas.width = Math.round(box.clientWidth * devicePixelRatio);
  canvas.height = Math.round((canvas.width * stage.ground) / stage.width);
  return new Scene(canvas, stage, steps, patience);
}

/** What is happening right now, in plain words. */
function story(now: number, down: boolean): string[] {
  if (down) return ["The workers have crashed. Unfinished orders go back to waiting."];
  // The first senders give up half a second after a crash would be over.
  if (now < rules.crash.to) return ["Orders arrive faster than the workers can create them, so they wait."];
  return ["Without a queue, senders give up after 5 seconds.", "With one, every order can wait."];
}

/** How the run ended. The numbers are the ones on the counters. */
function result(direct: Tally, queued: Tally): string[] {
  const all = queued.created === rules.orders ? "all " : "";
  return [
    `Without a queue, ${direct.created} orders were created and ${direct.timedOut} timed out.`,
    `With one, ${all}${queued.created} were created.`,
  ];
}
