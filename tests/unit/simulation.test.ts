import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { newTally, outcome, rules, simulate, type State, type Step } from "../../src/lib/simulation.ts";

/** Where an order may go from each state. "created" and "timedOut" are final. */
const next: Record<State, State[]> = {
  coming: ["waiting"],
  waiting: ["working", "timedOut"],
  working: ["created", "waiting"],
  created: [],
  timedOut: [],
};

const arrivedAt = (order: number) => (order * rules.arrival) / rules.orders;
const sum = (tally: Record<State, number>) => Object.values(tally).reduce((a, b) => a + b, 0);

for (const queue of [false, true]) {
  for (const crash of [false, true]) {
    describe(`${queue ? "with" : "without"} a queue, ${crash ? "with" : "without"} a crash`, () => {
      const steps = simulate({ queue, crash });

      test("every order is always in exactly one state, and they add up to 200", () => {
        const states = Array<State>(rules.orders).fill("coming");
        const tally = newTally();
        assert.equal(sum(tally), rules.orders);

        for (const { order, state } of steps) {
          const before = states[order];
          assert.ok(next[before].includes(state), `order ${order} went from ${before} to ${state}`);
          states[order] = state;
          tally[before]--;
          tally[state]++;
          assert.equal(sum(tally), rules.orders);
          assert.equal(tally[state], states.filter((s) => s === state).length);
        }

        assert.deepEqual(tally, outcome(steps));
        assert.equal(tally.created + tally.timedOut, rules.orders);
      });

      test("the steps come in the order they happen", () => {
        assert.deepEqual(steps, steps.toSorted((a, b) => a.at - b.at));
      });

      test("200 orders arrive evenly over two seconds", () => {
        const seen = new Set<number>();
        const arrivals = steps.filter(({ order }) => !seen.has(order) && seen.add(order));
        assert.deepEqual(
          arrivals.map(({ at }) => at),
          Array.from({ length: 200 }, (_, order) => order * 10),
        );
      });

      test("each worker creates one order at a time, and needs 500 ms for it", () => {
        const jobs = new Map<number, Step>();
        for (const step of steps) {
          if (step.state === "working") {
            assert.ok(step.worker !== undefined && step.worker < rules.workers);
            assert.ok(!jobs.has(step.worker), `worker ${step.worker} is busy`);
            jobs.set(step.worker, step);
          } else {
            const job = [...jobs.values()].find(({ order }) => order === step.order);
            if (!job) continue;
            jobs.delete(job.worker!);
            if (step.state === "created") {
              assert.equal(step.worker, job.worker);
              assert.equal(step.at - job.at, rules.work);
            }
          }
        }
        assert.equal(jobs.size, 0);
      });

      test(crash ? "no order is created while the workers are down" : "the workers never stop", () => {
        const { from, to } = rules.crash;
        const inCrash = steps.filter(({ at }) => at > from && at < to);
        const busy = inCrash.some(({ state }) => state === "working" || state === "created");
        assert.equal(busy, !crash);
      });
    });
  }
}

describe("the results", () => {
  const results = (queue: boolean, crash: boolean) => {
    const { created, timedOut } = outcome(simulate({ queue, crash }));
    return { created, timedOut };
  };

  test("with a queue, all 200 orders are created, crash or no crash", () => {
    assert.deepEqual(results(true, false), { created: 200, timedOut: 0 });
    assert.deepEqual(results(true, true), { created: 200, timedOut: 0 });
  });

  test("without a queue, 104 are created and 96 time out", () => {
    assert.deepEqual(results(false, false), { created: 104, timedOut: 96 });
  });

  test("without a queue, a crash leaves 49 created and 151 timed out", () => {
    assert.deepEqual(results(false, true), { created: 49, timedOut: 151 });
  });

  test("without a queue, a sender gets its order within 5 seconds or gives up after exactly 5", () => {
    for (const crash of [false, true]) {
      for (const { at, order, state } of simulate({ queue: false, crash })) {
        const waited = at - arrivedAt(order);
        if (state === "created") assert.ok(waited <= rules.patience);
        if (state === "timedOut") assert.equal(waited, rules.patience);
      }
    }
  });
});
