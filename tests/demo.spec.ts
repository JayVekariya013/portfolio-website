import { expect, test, type Locator, type Page } from "@playwright/test";

// The simulation itself has unit tests. These check what a visitor sees.

const calm = "Without a queue, 104 orders were created and 96 timed out. With one, all 200 were created.";
const crashed = "Without a queue, 49 orders were created and 151 timed out. With one, all 200 were created.";

/** Longer than either run. */
const wholeRun = 10_000;

function parts(page: Page) {
  const demo = page.locator("section", { has: page.locator("#demo") });
  return {
    demo,
    heading: page.locator("#demo"),
    send: demo.getByRole("button", { name: "Send 200 orders" }),
    crash: demo.getByRole("button", { name: "Send them and crash the workers" }),
    direct: demo.getByRole("figure", { name: "The sender waits for each order to be created" }),
    queued: demo.getByRole("figure", { name: "Each order is saved first, then queued" }),
    line: demo.locator("[aria-live]"),
  };
}

/** Opens the home page and stops its clock, so that a test can move the time itself. */
async function open(page: Page) {
  await page.clock.install({ time: 0 });
  await page.goto("/", { waitUntil: "networkidle" });
  await page.clock.pauseAt(60_000);
  const demo = parts(page);
  await expect(demo.line).toHaveText("8 workers are waiting for the first order.");
  return demo;
}

test("the demo plays once by itself when it scrolls into view", async ({ page }) => {
  const { direct, queued, line } = await open(page);
  await expect(direct.locator("dd")).toHaveText(["0", "0", "0"]);
  await page.clock.runFor(wholeRun);
  await expect(direct.locator("dd")).toHaveText(["0", "0", "0"]);

  await direct.scrollIntoViewIfNeeded();
  await expect(line).toHaveText("Orders arrive faster than the workers can create them, so they wait.");
  await page.clock.runFor(wholeRun);
  await expect(line).toHaveText(calm);
  await expect(direct.locator("dd")).toHaveText(["0", "104", "96"]); // On hold, created, timed out.
  await expect(queued.locator("dd")).toHaveText(["200", "0", "200"]); // Saved, in the queue, created.

  // Scrolling back to it doesn't start it again.
  await page.locator("#about").scrollIntoViewIfNeeded();
  await direct.scrollIntoViewIfNeeded();
  await page.clock.runFor(1000);
  await expect(line).toHaveText(calm);
});

test("a crash stops the workers, and with a queue every order is still created", async ({ page }) => {
  const { crash, direct, queued, line } = await open(page);
  await crash.click();
  await page.clock.runFor(1500); // The demo runs at double speed, so this is 3 seconds in.
  await expect(line).toHaveText("The workers have crashed. Unfinished orders go back to waiting.");
  await expect(direct.locator("dd")).toHaveText(["183", "17", "0"]);
  await expect(queued.locator("dd")).toHaveText(["200", "183", "17"]);

  await page.clock.runFor(wholeRun);
  await expect(line).toHaveText(crashed);
  await expect(direct.locator("dd")).toHaveText(["0", "49", "151"]);
  await expect(queued.locator("dd")).toHaveText(["200", "0", "200"]);
});

test("a run that someone starts with the keyboard isn't started again by scrolling", async ({ page }) => {
  // A screen this low has room for the buttons, but not for the scenes.
  await page.setViewportSize({ width: page.viewportSize()!.width, height: 400 });
  const { heading, crash, direct, line } = await open(page);
  await heading.evaluate((element) => element.scrollIntoView());
  await crash.press("Enter");
  await page.clock.runFor(4000);
  await direct.scrollIntoViewIfNeeded();
  await page.clock.runFor(6000);
  await expect(line).toHaveText(crashed);
});

test("the picture shows as many parcels as the counters say, all in full view", async ({ page }) => {
  const { send, crash, direct, queued, line } = await open(page);
  for (const [button, result, created] of [
    [send, calm, 104],
    [crash, crashed, 49],
  ] as const) {
    await button.click();
    await page.clock.runFor(wholeRun);
    await expect(line).toHaveText(result);

    const left = await pixels(direct);
    const right = await pixels(queued);
    // 200 whole parcels cover the same area on both sides, however they are stacked.
    expect(left.painted).toBe(right.painted);
    expect(left.painted % 200).toBe(0);
    expect(left.white / right.white).toBe(created / 200);
  }
});

test("the picture stays whole and sharp when the window changes, also during a run", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  const { send, direct, queued, line } = await open(page);
  await send.click();
  await page.clock.runFor(1500);
  await page.setViewportSize({ width: 740, height: 360 }); // Like turning a phone.
  await page.clock.runFor(wholeRun);
  await expect(line).toHaveText(calm);

  for (const width of [740, 393, 1100, 1366]) {
    await page.setViewportSize({ width, height: 740 });
    await expect(async () => {
      const left = await pixels(direct);
      const right = await pixels(queued);
      expect([left.sharp, right.sharp]).toEqual([true, true]);
      expect(left.painted).toBe(right.painted);
      expect(left.painted % 200).toBe(0);
    }, `at ${width} px`).toPass({ timeout: 3000 });
  }
});

test("nothing around the demo moves while it runs", async ({ page }) => {
  const { demo, send, crash } = await open(page);
  const heights = [await height(demo)];
  for (const button of [send, crash]) {
    await button.click();
    for (let time = 0; time < wholeRun; time += 1000) {
      await page.clock.runFor(1000);
      heights.push(await height(demo));
    }
  }
  expect(new Set(heights).size).toBe(1);
});

test("the demo and its result fit on the screen of a laptop", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const { heading, line } = await open(page);
  const top = (await heading.boundingBox())!.y;
  const last = (await line.boundingBox())!;
  expect(last.y + last.height - top).toBeLessThan(900);
});

test("no counter label wraps or runs into the next one", async ({ page }) => {
  const { demo } = await open(page);
  const labels = await demo.locator("dt").evaluateAll((all) =>
    all.map((label) => ({
      text: label.textContent,
      fits: label.scrollWidth <= label.clientWidth,
      lines: Math.round(label.clientHeight / parseFloat(getComputedStyle(label).lineHeight)),
    })),
  );
  expect(labels).toHaveLength(6);
  for (const { text, fits, lines } of labels) expect({ text, fits, lines }).toEqual({ text, fits: true, lines: 1 });
});

test("with reduced motion, the demo shows how it ends straight away", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/", { waitUntil: "networkidle" });
  const { crash, direct, line } = parts(page);
  await expect(line).toHaveText(calm);
  await direct.scrollIntoViewIfNeeded();
  await expect(line).toHaveText(calm);

  await crash.click();
  await expect(line).toHaveText(crashed, { timeout: 500 });
});

test("without JavaScript, the demo shows how it ends and hides its buttons", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  const { send, crash, line } = parts(page);
  await expect(line).toHaveText(calm);
  await expect(send).toBeHidden();
  await expect(crash).toBeHidden();
  await context.close();
});

/** How much of a scene the parcels cover, how much of that is white, and if every pixel is one on the screen. */
function pixels(scene: Locator): Promise<{ painted: number; white: number; sharp: boolean }> {
  return scene.locator("canvas").evaluate((element) => {
    const canvas = element as HTMLCanvasElement;
    const { data } = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height);
    let painted = 0;
    let white = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] === 0) continue;
      painted++;
      if (data[i] + data[i + 1] + data[i + 2] === 3 * 255) white++;
    }
    const { width, height } = canvas.getBoundingClientRect();
    const near = (a: number, b: number) => Math.abs(a - b) < 0.6;
    const sharp = near(canvas.width, width * devicePixelRatio) && near(canvas.height, height * devicePixelRatio);
    return { painted, white, sharp };
  });
}

async function height(element: Locator): Promise<number> {
  return (await element.boundingBox())!.height;
}
