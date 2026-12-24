/**
 * The hire page: what a visitor can send, and the email that their answers
 * become. The site sends and stores nothing. The visitor sends the email.
 */

type Question = {
  ask: string;
  /** Room for a longer answer. */
  lines?: number;
  /** Stands beside the next one. */
  half?: boolean;
};

export type KindId = "full-time" | "part-time" | "project" | "hours" | "other";

export type Kind = { id: KindId; name: string; questions: Question[] };

/** The first one is ticked when the page opens. */
export const kinds: Kind[] = [
  {
    id: "full-time",
    name: "A full-time job",
    questions: [
      { ask: "Company" },
      { ask: "The role, or a link to it", lines: 1 },
      { ask: "Place, or remote", half: true },
      { ask: "Pay range", half: true },
    ],
  },
  {
    id: "part-time",
    name: "A part-time job",
    questions: [
      { ask: "What would I work on?", lines: 2 },
      { ask: "Hours a week", half: true },
      { ask: "For how long?", half: true },
      { ask: "Budget" },
    ],
  },
  {
    id: "project",
    name: "A project",
    questions: [
      { ask: "What should it do?", lines: 2 },
      { ask: "What do you have already?", lines: 1 },
      { ask: "Needed by", half: true },
      { ask: "Budget", half: true },
    ],
  },
  {
    id: "hours",
    name: "A few hours of help",
    questions: [
      { ask: "What is wrong, or what should change?", lines: 2 },
      { ask: "What is it built with?" },
      { ask: "Needed by", half: true },
      { ask: "Budget", half: true },
    ],
  },
  {
    id: "other",
    name: "Something else",
    questions: [{ ask: "What is on your mind?", lines: 3 }],
  },
];

/** Every question as it reads in the email, with its answer. */
type Line = { ask: string; answer: string };

export type Message = { subject: string; lines: Line[] };

/**
 * Questions without an answer are left out. If none has one, they all stay,
 * so that the visitor can answer them in the email.
 */
export function writeMessage({ name, questions }: Kind, answers: string[]): Message {
  const lines = questions.map(({ ask }, i) => ({
    ask: ask.endsWith("?") ? ask : `${ask}:`,
    answer: (answers[i] ?? "").replace(/\r\n?/g, "\n").trim(),
  }));
  const answered = lines.filter(({ answer }) => answer);
  return { subject: `Order 201: ${name.toLowerCase()}`, lines: answered.length ? answered : lines };
}

/** The message as plain text. An answer of several lines starts under its question. */
export function plainText({ lines }: Message): string {
  return lines
    .map(({ ask, answer }) => `${ask}${answer.includes("\n") ? "\n" : " "}${answer}`.trimEnd())
    .join("\n\n");
}

/**
 * Chrome and Edge on Windows ignore a click on an email link that is longer
 * than about 2,000 characters. Nothing opens, and nothing says why.
 */
const longestLink = 2000;

/** Two links that open the message in an email. If it is too long for a link, they leave it out. */
export function emailLinks(to: string, message: Message) {
  const start = `mailto:${to}?subject=${encodeURIComponent(message.subject)}`;
  const whole = `${start}&body=${encodeURIComponent(plainText(message).replaceAll("\n", "\r\n"))}`;
  const fits = whole.length <= longestLink;
  const app = fits ? whole : start;
  // Browsers use this address for people who chose Gmail for their email links.
  const gmail = `https://mail.google.com/mail/?extsrc=mailto&url=${encodeURIComponent(app)}`;
  return { app, gmail, fits };
}
