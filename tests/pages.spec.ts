import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { caseStudies } from "../src/lib/case-studies";
import { pages, site } from "../src/lib/site";

for (const path of pages) {
  test.describe(path, () => {
    test("opens without an error", async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(String(error)));
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });

      const response = await page.goto(path, { waitUntil: "networkidle" });

      expect(response?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      expect(errors).toEqual([]);
    });

    test("never scrolls sideways", async ({ page }) => {
      await page.goto(path);
      const { content, window } = await page.evaluate(() => ({
        content: document.documentElement.scrollWidth,
        window: document.documentElement.clientWidth,
      }));
      expect(content).toBeLessThanOrEqual(window);
    });

    test("has no accessibility problems a tool can find", async ({ page }) => {
      await page.goto(path);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map(({ id, nodes }) => ({ id, where: nodes.map((n) => n.target) }))).toEqual([]);
    });

    test("can be used with a keyboard only", async ({ page }) => {
      await page.goto(path);
      const targets = await page.locator("a[href]:visible, button:visible").count();
      const reached = new Set<string>();

      for (let i = 0; i < targets; i++) {
        await page.keyboard.press("Tab");
        const focused = await page.evaluate(() => {
          const element = document.activeElement as HTMLElement;
          const all = [...document.querySelectorAll("a[href], button")];
          const { outlineStyle, outlineWidth } = getComputedStyle(element);
          return {
            id: String(all.indexOf(element)),
            outline: outlineStyle === "none" ? 0 : parseFloat(outlineWidth),
          };
        });
        expect(focused.outline).toBeGreaterThanOrEqual(2);
        reached.add(focused.id);
      }

      expect(reached.has("-1")).toBe(false);
      expect(reached.size).toBe(targets);
    });

    test("says the same with JavaScript off", async ({ page, browser, baseURL, viewport }) => {
      // Wait for the scripts to run, or this would compare two unscripted pages.
      await page.goto(path, { waitUntil: "networkidle" });
      const withScripts = await words(page);

      const plain = await browser.newContext({ baseURL, viewport, javaScriptEnabled: false });
      const plainPage = await plain.newPage();
      await plainPage.goto(path);
      const withoutScripts = await words(plainPage);
      await plain.close();

      // Apart from the demo, only the print button needs JavaScript.
      expect(withoutScripts).toBe(withScripts.replace(/\s*Print or save as PDF/, ""));
    });
  });
}

test("every page has its own title, description and preview image", async ({ page, request }) => {
  const seen = { title: new Set(), description: new Set(), image: new Set() };

  for (const path of pages) {
    await page.goto(path);
    const image = await content(page, "og:image");
    const address = await page.locator("link[rel=canonical]").getAttribute("href");
    expect(await content(page, "og:url")).toBe(address);
    seen.title.add(await page.title());
    seen.description.add(await content(page, "description"));
    seen.image.add(image);

    const { pathname, search } = new URL(image);
    const response = await request.get(pathname + search);
    expect(response.headers()["content-type"]).toBe("image/png");
    expect(size(await response.body())).toEqual({ width: 1200, height: 630 });
  }

  for (const values of Object.values(seen)) expect(values.size).toBe(pages.length);
});

test("every link inside the site leads somewhere", async ({ page, request, baseURL }) => {
  const links = (await allLinks(page)).filter((href) => new URL(href).origin === baseURL);

  expect(links.length).toBeGreaterThan(pages.length);
  for (const href of links) {
    const { hash } = new URL(href);
    expect((await request.get(href)).status(), href).toBe(200);
    if (hash) {
      await page.goto(href);
      await expect(page.locator(hash), href).toHaveCount(1);
    }
  }
});

test("every link to another site opens", async ({ page, request }, { project }) => {
  test.skip(!process.env.CI || project.name !== "laptop", "Needs the internet, so it runs once, on GitHub.");
  const links = (await allLinks(page)).filter(
    // LinkedIn turns scripts away, so only a person can check that link.
    (href) => href.startsWith("https://") && !href.startsWith(site.linkedin),
  );

  expect(links.length).toBeGreaterThan(0);
  for (const href of links) {
    const opens = async () => expect((await request.get(href)).status(), href).toBe(200);
    await expect(opens).toPass({ intervals: [2_000, 5_000], timeout: 20_000 });
  }
});

test("the case studies lead from one to the next", async ({ page }) => {
  await page.goto(caseStudies[0].href);
  for (const next of [...caseStudies.slice(1), caseStudies[0]]) {
    await page.getByRole("navigation", { name: "Next case study" }).getByRole("link").click();
    await expect(page.getByRole("heading", { level: 1, name: next.title })).toBeVisible();
    expect(new URL(page.url()).pathname).toBe(next.href);
  }
});

test("a wrong address gets a page that helps", async ({ page }) => {
  const response = await page.goto("/no-such-page");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("main").getByRole("link", { name: "Home" })).toBeVisible();
});

test("the sitemap lists every page", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  const listed = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => new URL(url).pathname);
  expect(listed).toEqual([...pages]);
});

test("the resume prints on one page", async ({ page }) => {
  await page.goto("/resume", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const pdf = await page.pdf({ preferCSSPageSize: true });
  expect(pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)).toHaveLength(1);
});

test("the demo's heading shows on the first screen of a small laptop", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 620 });
  await page.goto("/");
  await expect(page.locator("#demo")).toBeInViewport({ ratio: 1 });
});

/** Every address the site links to, once. */
async function allLinks(page: Page): Promise<string[]> {
  const links = new Set<string>();
  for (const path of pages) {
    await page.goto(path);
    const found = await page.locator("a[href]").evaluateAll((all) => all.map((a) => (a as HTMLAnchorElement).href));
    for (const href of found) links.add(href);
  }
  return [...links];
}

/** All the words on a page, without the order demo. */
async function words(page: Page): Promise<string> {
  const demo = page.locator("section", { has: page.locator("#demo") });
  if (await demo.count()) await demo.evaluate((section) => section.remove());
  return page.locator("main").innerText();
}

async function content(page: Page, name: string): Promise<string> {
  const tag = page.locator(`meta[property="${name}"], meta[name="${name}"]`);
  return (await tag.getAttribute("content")) ?? "";
}

/** Width and height, read from the header of a PNG file. */
function size(png: Buffer) {
  return { width: png.readUInt32BE(16), height: png.readUInt32BE(20) };
}
