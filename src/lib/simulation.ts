/**
 * The order demo's simulation: rules and numbers, no drawing code.
 *
 * 200 orders arrive in two seconds, and 8 workers create them. Without a queue
 * every sender waits for its order and gives up after 5 seconds. With a queue
 * every order is saved at once, so it can wait as long as it has to.
 */

/** All times are in milliseconds. */
export const rules = {
  orders: 200,
  workers: 8,
  /** The orders arrive evenly over this time. */
  arrival: 2000,
  /** What one worker needs to create one order. */
  work: 500,
  /** How long a sender waits. Shopify sets this limit for webhooks. */
  patience: 5000,
  /** When the workers are down, in the run in which they crash. */
  crash: { from: 1500, to: 4500 },
};

export type State = "coming" | "waiting" | "working" | "created" | "timedOut";

/** An order moves to a new state. `worker` is the one that has it or made it. */
export type Step = { at: number; order: number; state: State; worker?: number };

/** How many orders are in each state. */
export type Tally = Record<State, number>;

/** Orders arrive one tick apart, so everything that happens falls on a tick. */
const tick = rules.arrival / rules.orders;

/** The slowest run, with a queue and a crash, needs 16 seconds. */
const longest = 20_000;

/** Runs the whole simulation and returns every step, in the order it happens. */
export function simulate({ queue, crash }: { queue: boolean; crash: boolean }): Step[] {
  const steps: Step[] = [];
  const waiting: number[] = []; // Order numbers, oldest first.
  const jobs: ({ order: number; doneAt: number } | null)[] = Array(rules.workers).fill(null);

  for (let now = 0; now < longest; now += tick) {
    const down = crash && now >= rules.crash.from && now < rules.crash.to;

    // Workers finish orders. In a crash, the unfinished ones go back to waiting.
    jobs.forEach((job, worker) => {
      if (!job) return;
      if (job.doneAt === now) {
        steps.push({ at: now, order: job.order, state: "created", worker });
        jobs[worker] = null;
      } else if (down) {
        steps.push({ at: now, order: job.order, state: "waiting" });
        jobs[worker] = null;
        waiting.push(job.order);
      }
    });
    waiting.sort((a, b) => a - b);

    // The next order arrives.
    if (now < rules.arrival) {
      steps.push({ at: now, order: now / tick, state: "waiting" });
      waiting.push(now / tick);
    }

    // Without a queue, senders that have waited too long give up.
    while (!queue && waiting.length > 0 && now - waiting[0] * tick >= rules.patience) {
      steps.push({ at: now, order: waiting.shift()!, state: "timedOut" });
    }

    // Free workers take the oldest orders that they can still finish in time.
    // The orders are dealt out in turn, as RabbitMQ does it.
    if (down) continue;
    const inTime = (order: number) => queue || now + rules.work <= order * tick + rules.patience;
    for (const order of waiting.filter(inTime)) {
      const turn = order % rules.workers;
      const worker = jobs[turn] ? jobs.indexOf(null) : turn;
      if (worker === -1) break;
      steps.push({ at: now, order, state: "working", worker });
      jobs[worker] = { order, doneAt: now + rules.work };
      waiting.splice(waiting.indexOf(order), 1);
    }
  }

  return steps;
}

/** Everything is still to come. */
export function newTally(): Tally {
  return { coming: rules.orders, waiting: 0, working: 0, created: 0, timedOut: 0 };
}

/** How many orders are in each state once all the steps are done. */
export function outcome(steps: Step[]): Tally {
  const tally = newTally();
  const states = new Map<number, State>();
  for (const { order, state } of steps) {
    tally[states.get(order) ?? "coming"]--;
    tally[state]++;
    states.set(order, state);
  }
  return tally;
}
