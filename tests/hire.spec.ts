import { expect, test, type Page } from "@playwright/test";
import { kinds } from "../src/lib/hire";
import { site } from "../src/lib/site";
import { isAccessible, neverScrollsSideways } from "./checks";

// The message itself has unit tests. These check what a visitor sees and can do.

function parts(page: Page) {
  return {
    title: page.getByRole("heading", { level: 1 }),
    seal: page.getByRole("button", { name: "Seal it" }),
    app: page.getByRole("link", { name: "Open in my email app" }),
    gmail: page.getByRole("link", { name: "Open in Gmail" }),
    copy: page.getByRole("button", { name: "Copy the message" }),
    change: page.getByRole("button", { name: "Change something" }),
  };
}

async function open(page: Page) {
  await page.goto("/hire", { waitUntil: "networkidle" });
  return parts(page);
}

const opened = "You\u2019re order 201.";
const sealed = "Sealed. Now send it.";

async function fillIn(page: Page, kind: string, answers: Record<string, string>) {
  await page.getByRole("radio", { name: kind }).check();
  for (const [question, answer] of Object.entries(answers)) {
    await page.getByRole("textbox", { name: question }).fill(answer);
  }
}

test("a full-time job is ticked first, and every choice shows its own questions", async ({ page }) => {
  await open(page);
  await expect(page.getByRole("radio", { checked: true })).toHaveAccessibleName("A full-time job");

  for (const { name, questions } of kinds) {
    await page.getByRole("radio", { name }).check();
    await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
    await expect(page.getByRole("textbox")).toHaveCount(questions.length);
    for (const { ask } of questions) await expect(page.getByRole("textbox", { name: ask })).toBeVisible();
  }
});

test("sealing it writes an email with the answers", async ({ page, isMobile }) => {
  const { title, seal, app, gmail } = await open(page);
  await fillIn(page, "A project", {
    "What should it do?": "Send the orders of three shops to one warehouse.\nNow I copy them by hand.",
    "Needed by": "March",
  });
  await seal.click();

  await expect(title).toHaveText(sealed);
  await expect(title).toBeFocused();
  await expect(title).toBeInViewport();
  await expect(page.getByRole("definition")).toContainText([
    site.email,
    "Order 201: a project",
    "What should it do?\nSend the orders of three shops to one warehouse.\nNow I copy them by hand.",
    "Needed by: March",
  ]);

  const { protocol, pathname, searchParams } = new URL((await app.getAttribute("href"))!);
  expect(protocol + pathname).toBe(`mailto:${site.email}`);
  expect(searchParams.get("subject")).toBe("Order 201: a project");
  expect(searchParams.get("body")).toBe(
    "What should it do?\r\nSend the orders of three shops to one warehouse.\r\nNow I copy them by hand.\r\n\r\nNeeded by: March",
  );

  // On a phone, that link opens Gmail's inbox instead of a new email.
  await expect(gmail).toBeVisible({ visible: !isMobile });
});

test("the message can be copied", async ({ page, context, browserName }) => {
  test.skip(browserName !== "chromium", "Only Chromium lets a test read what was copied.");
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const { seal, copy } = await open(page);
  await fillIn(page, "A part-time job", { "Hours a week": "10", Budget: "Open" });
  await seal.click();
  await copy.click();
  await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "Order 201: a part-time job\n\nHours a week: 10\n\nBudget: Open",
  );
});

test("a message that is too long for a link is copied first", async ({ page }) => {
  const { seal, app } = await open(page);
  await fillIn(page, "Something else", { "What is on your mind?": "I have an idea. ".repeat(150) });
  await seal.click();
  await expect(page.getByText("This message is too long for a link to carry.")).toBeVisible();
  await expect(page.getByRole("main").getByRole("button").first()).toHaveText("Copy the message");
  expect(new URL((await app.getAttribute("href"))!).searchParams.has("body")).toBe(false);
  await neverScrollsSideways(page);
});

test("the Back button and \u201cChange something\u201d both open it again, with the answers still in it", async ({ page }) => {
  const { title, seal, change } = await open(page);
  await fillIn(page, "A few hours of help", { "What is it built with?": "Angular 9" });

  for (const goBack of [() => page.goBack(), () => change.click()]) {
    await seal.click();
    await expect(title).toHaveText(sealed);
    await goBack();
    await expect(title).toHaveText(opened);
    await expect(seal).toBeFocused();
    await expect(seal).toBeInViewport();
    await expect(page.getByRole("textbox", { name: "What is it built with?" })).toHaveValue("Angular 9");
  }

  await page.goForward();
  await expect(title).toHaveText(sealed);
});

test("nothing is lost when you look at another page first", async ({ page }) => {
  const { title, seal } = await open(page);
  const company = page.getByRole("textbox", { name: "Company" });
  await company.fill("Example Ltd");
  await page.getByRole("link", { name: "My resume" }).click();
  await expect(page).toHaveURL("/resume");
  await page.goBack();
  await expect(company).toHaveValue("Example Ltd");

  await seal.click();
  await page.getByRole("navigation").getByRole("link", { name: "Resume" }).click();
  await expect(page).toHaveURL("/resume");
  await page.goBack();
  await expect(title).toHaveText(sealed);
  await page.goBack();
  await expect(title).toHaveText(opened);
  await expect(company).toHaveValue("Example Ltd");
});

test("nothing you type leaves the page", async ({ page }) => {
  const sent: string[] = [];
  page.on("request", (request) => sent.push(`${request.url()} ${request.postData()}`));

  const { title, seal, change } = await open(page);
  await fillIn(page, "Something else", { "What is on your mind?": "zebra" });
  await seal.click();
  await expect(title).toHaveText(sealed);
  await change.click();
  await page.getByRole("link", { name: "the queue in my demo" }).click();
  await expect(page).toHaveURL("/#demo");

  expect(sent.length).toBeGreaterThan(0);
  expect(sent.filter((request) => request.includes("zebra"))).toEqual([]);
});

test("the skip link doesn't open a sealed parcel", async ({ page }) => {
  const { title, seal } = await open(page);
  await seal.click();
  await page.getByRole("link", { name: "Skip to the content" }).press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  await expect(title).toHaveText(sealed);

  await page.goBack();
  await expect(title).toHaveText(sealed);
  await page.goBack();
  await expect(title).toHaveText(opened);
});

test("every label and the sealed parcel fit the screen and work for everyone", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const { title, seal } = await open(page);
  for (const { name } of kinds) {
    await page.getByRole("radio", { name }).check();
    await neverScrollsSideways(page);
    await isAccessible(page);
  }

  await seal.click();
  await expect(title).toHaveText(sealed);
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  await neverScrollsSideways(page);
  await isAccessible(page);
});

test("the top bar leads to it and marks it, and only other pages end with the contact block", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const link = page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Hire me" });
  const contact = page.getByRole("contentinfo");
  await expect(link).not.toHaveAttribute("aria-current");
  await expect(contact).toBeVisible();

  await link.click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(opened);
  await expect(link).toHaveAttribute("aria-current", "page");
  await expect(contact).toBeHidden();
});
