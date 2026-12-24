import assert from "node:assert/strict";
import { test } from "node:test";
import { emailLinks, kinds, plainText, writeMessage, type KindId } from "../../src/lib/hire.ts";

const kind = (id: KindId) => kinds.find((kind) => kind.id === id)!;

test("the full-time job comes first, and nothing asks more than four questions", () => {
  assert.equal(kinds[0].id, "full-time");
  for (const { name, questions } of kinds) assert.ok(questions.length <= 4, name);
});

test("the message has every answer, and leaves out the questions without one", () => {
  const message = writeMessage(kind("project"), ["Sync our stock ", "A shop", "", "₹50,000"]);
  assert.equal(message.subject, "Order 201: a project");
  assert.equal(
    plainText(message),
    "What should it do? Sync our stock\n\nWhat do you have already? A shop\n\nBudget: ₹50,000",
  );
});

test("an answer of several lines starts under its question", () => {
  const message = writeMessage(kind("other"), ["Two things:\r\n1. The demo\r\n2. The resume"]);
  assert.equal(plainText(message), "What is on your mind?\nTwo things:\n1. The demo\n2. The resume");
});

test("without any answer, the message has all the questions", () => {
  const message = writeMessage(kind("full-time"), ["", " ", "\n", ""]);
  assert.equal(plainText(message), "Company:\n\nThe role, or a link to it:\n\nPlace, or remote:\n\nPay range:");
});

test("both links carry the address, the subject and the message", () => {
  const message = writeMessage(kind("hours"), ["100% of orders & more?\nनमस्ते #1", "C++", "", ""]);
  const { app, gmail, fits } = emailLinks("me@example.com", message);
  assert.ok(fits);

  const link = new URL(app);
  assert.equal(link.protocol + link.pathname, "mailto:me@example.com");
  assert.equal(link.searchParams.get("subject"), message.subject);
  assert.equal(link.searchParams.get("body"), plainText(message).replaceAll("\n", "\r\n"));
  assert.ok(!app.includes("+"), "email apps show a plus as a plus");
  assert.equal(new URL(gmail).searchParams.get("url"), app);
});

test("a message that is too long for a link stays out of it", () => {
  const links = (length: number) => emailLinks("me@example.com", writeMessage(kind("other"), ["a".repeat(length)]));
  assert.equal(links(1800).fits, true);
  for (const { app, gmail, fits } of [links(2000), links(50_000)]) {
    assert.equal(fits, false);
    assert.equal(app, "mailto:me@example.com?subject=Order%20201%3A%20something%20else");
    assert.equal(new URL(gmail).searchParams.get("url"), app);
  }
});
