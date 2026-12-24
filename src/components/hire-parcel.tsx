"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { emailLinks, kinds, plainText, writeMessage, type Kind, type KindId, type Message } from "@/lib/hire";
import { site } from "@/lib/site";
import { CopyButton } from "./copy-button";
import { Barcode, OpenTop, ThisWayUp } from "./parcel-parts";

/** The form decides by itself which label shows, so that also works without JavaScript. */
const shownFor: Record<KindId, string> = {
  "full-time": "group-has-[[value=full-time]:checked]:grid",
  "part-time": "group-has-[[value=part-time]:checked]:grid",
  project: "group-has-[[value=project]:checked]:grid",
  hours: "group-has-[[value=hours]:checked]:grid",
  other: "group-has-[[value=other]:checked]:grid",
};

/** The lines between the parts of a label are gaps that show its dark ground. */
const label = "grid gap-0.5 border-[3px] border-ink bg-ink";
const part = "bg-white px-3.5 lg:px-6";
const fieldName = "text-[0.9375rem] font-semibold";
const button =
  "inline-flex min-h-13 cursor-pointer items-center justify-center border-2 border-ink px-5 font-semibold whitespace-nowrap no-underline xl:px-7";
const dark = `${button} bg-ink text-white hover:border-link hover:bg-link`;
const light = `${button} bg-white text-ink hover:bg-ink hover:text-white`;

type HireParcelProps = {
  /** What a visitor should know before they answer, for each kind of work. */
  know: Record<KindId, ReactNode>;
};

/**
 * An open parcel with a form on its label. Sealing it turns the answers into
 * an email, which the visitor reads here and sends from their own account.
 */
export function HireParcel({ know }: HireParcelProps) {
  const [message, setMessage] = useState<Message>();
  const form = useRef<HTMLFormElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const sealButton = useRef<HTMLButtonElement>(null);

  function close() {
    flushSync(() => setMessage(read(form.current!)));
    heading.current!.focus({ preventScroll: true });
  }

  function open() {
    flushSync(() => setMessage(undefined));
    sealButton.current!.focus({ preventScroll: true });
  }

  function seal() {
    history.replaceState({ sealed: false }, ""); // It can still say true after a reload.
    history.pushState({ sealed: true }, "");
    close();
    scrollTo(0, 0);
  }

  // A sealed parcel is a step in the browser's history, so the Back button opens it again.
  useEffect(() => {
    function follow() {
      const sealed: boolean | undefined = history.state?.sealed;
      if (sealed === undefined || sealed === form.current!.hidden) return;
      if (sealed) close();
      else open();
    }
    addEventListener("popstate", follow);
    return () => removeEventListener("popstate", follow);
  }, []);

  return (
    <>
      <div className="wrap pt-6 pb-6 sm:pt-10 sm:pb-8">
        <h1 ref={heading} tabIndex={-1} className="display text-h1 outline-none">
          {message ? "Sealed. Now send it." : "You\u2019re order 201."}
        </h1>
        <p className="mt-4 max-w-[38em] text-pretty sm:mt-5">
          {message ? (
            "Nothing has left this page yet. It goes from your own email."
          ) : (
            <>
              200 made-up orders went through <Link href="/#demo">the queue in my demo</Link>, and
              none got lost. Now send me yours: a job, a project or a question.
            </>
          )}
        </p>
      </div>
      <div className="relative mx-2.5 sm:mx-12 lg:mx-auto lg:w-[min(100%-9rem,59rem)]">
        <form
          ref={form}
          hidden={message !== undefined}
          method="dialog" // Does nothing by itself, so a click before the script runs sends nothing.
          onSubmit={(event) => {
            event.preventDefault();
            seal();
          }}
          className="group"
        >
          <OpenTop />
          {/* Two labels on a phone. On a laptop they are one. */}
          <div className="grid gap-4 border-x-[3px] border-ink bg-card px-3 pt-4 pb-5 lg:gap-0 lg:p-9">
            <div className={`${label} lg:border-b-0`}>
              <Address />
              <Choices />
              <div className="flex justify-center bg-white py-3 lg:hidden">
                <Barcode className="h-7" />
              </div>
            </div>
            <div className={`${label} lg:border-t-2`}>
              {kinds.map((kind) => (
                <Details key={kind.id} kind={kind} know={know[kind.id]} />
              ))}
              <div
                className={`${part} needs-js flex flex-wrap items-center gap-x-6 gap-y-3 py-3.5 lg:flex-nowrap lg:py-4`}
              >
                <button ref={sealButton} type="submit" className={`${dark} w-full lg:w-auto`}>
                  Seal it
                </button>
                <p className="leading-snug text-balance">
                  Leave out what you don&rsquo;t know. You see the whole message before anything is
                  sent.
                </p>
                <ThisWayUp className="ml-auto hidden h-16 shrink-0 lg:block" />
              </div>
            </div>
          </div>
        </form>
        {message ? (
          <SealedParcel message={message} open={() => (history.state?.sealed ? history.back() : open())} />
        ) : null}
      </div>
    </>
  );
}

function read(form: HTMLFormElement): Message {
  const data = new FormData(form);
  const kind = kinds.find(({ id }) => id === data.get("kind"))!;
  return writeMessage(
    kind,
    kind.questions.map((_, i) => String(data.get(`${kind.id}-${i}`))),
  );
}

function Address() {
  return (
    <dl className="grid grid-cols-[1fr_auto] gap-0.5 lg:grid-cols-[1fr_22rem]">
      <div className={`${part} pt-2.5 pb-3 lg:pt-4 lg:pb-5`}>
        <dt className={fieldName}>To</dt>
        <dd>
          <p className="display mt-1 text-[1.125rem] lg:text-[1.625rem]">{site.name}</p>
          <p className="mt-1 hidden lg:block">
            {site.role}, {site.place}
          </p>
        </dd>
      </div>
      <div className={`${part} pt-2.5 pb-3 lg:pt-4 lg:pb-5`}>
        <dt className={fieldName}>Order</dt>
        <dd className="mt-1 flex items-end justify-between lg:mt-2">
          <span className="display text-[1.125rem] lg:text-[3.25rem] lg:leading-none">201</span>
          <Barcode className="hidden h-14 lg:block" />
        </dd>
      </div>
    </dl>
  );
}

function Choices() {
  return (
    <fieldset className="min-w-0">
      <legend className={`${part} display w-full py-3 text-[1.25rem] lg:pt-4`}>What&rsquo;s inside?</legend>
      <div className="grid gap-0.5 pt-0.5 lg:grid-cols-5">
        {kinds.map(({ id, name }, i) => (
          <label
            key={id}
            className="flex min-h-13 cursor-pointer items-center gap-3 bg-white px-3.5 leading-tight font-semibold hover:underline has-checked:bg-card lg:min-h-20 lg:gap-2.5"
          >
            <span className="relative size-5.5 shrink-0">
              <input
                type="radio"
                name="kind"
                value={id}
                defaultChecked={i === 0}
                className="peer block size-full cursor-pointer appearance-none border-[3px] border-ink bg-white"
              />
              <svg
                viewBox="0 0 22 22"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 hidden peer-checked:block"
              >
                <path d="M5 11.5l4 4 8-9" strokeWidth="3.2" className="fill-none stroke-current" />
              </svg>
            </span>
            {name}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Both halves of one kind of work: what to know, and what to answer. */
function Details({ kind: { id, name, questions }, know }: { kind: Kind; know: ReactNode }) {
  const title = "display text-[1.125rem]";
  return (
    <section className={`hidden gap-0.5 lg:grid-cols-2 ${shownFor[id]}`}>
      <h2 className="bg-card px-3.5 py-3.5 font-semibold lg:sr-only">{name}</h2>
      <div className={`${part} pt-3 pb-5 lg:pt-4 lg:pb-6`}>
        <h3 className={title}>What you should know first</h3>
        {know}
      </div>
      <div className={`${part} pt-3 pb-5 lg:pt-4 lg:pb-6`}>
        <h3 className={title}>What I need from you</h3>
        <div className="mt-3 grid grid-cols-2 items-end gap-x-4 gap-y-3 lg:gap-x-6">
          {questions.map(({ ask, lines, half }, i) => {
            const field = { name: `${id}-${i}`, className: "needs-js ruled mt-0.5 block w-full" };
            return (
              <label key={ask} className={half ? "" : "col-span-2"}>
                <span className={fieldName}>{ask}</span>
                {lines ? (
                  <textarea rows={lines} style={{ minHeight: `${lines}lh` }} {...field} />
                ) : (
                  <input type="text" {...field} />
                )}
              </label>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function SealedParcel({ message, open }: { message: Message; open: () => void }) {
  const { app, gmail, fits } = emailLinks(site.email, message);
  const copy = (
    <CopyButton
      text={`${message.subject}\n\n${plainText(message)}`}
      label="Copy the message"
      className={`${fits ? light : dark} lg:min-w-48 xl:min-w-52`}
    />
  );
  return (
    <>
      <div className="origin-bottom motion-safe:animate-fold motion-reduce:invisible">
        <OpenTop />
      </div>
      <div className="relative border-[3px] border-b-0 border-ink bg-white px-3 pt-6 pb-6 motion-safe:animate-seal lg:p-9">
        <div className="absolute inset-y-0 left-1/2 w-12 -translate-x-1/2 bg-blue motion-safe:animate-tape lg:w-24" />
        <div className={`${label} relative leading-snug`}>
          <dl className="grid gap-0.5">
            <div className={`${part} pt-2.5 pb-3 lg:pt-4`}>
              <dt className={fieldName}>To</dt>
              <dd className="wrap-anywhere">{site.email}</dd>
            </div>
            <div className={`${part} pt-2.5 pb-3 lg:pt-4`}>
              <dt className={fieldName}>Subject</dt>
              <dd>{message.subject}</dd>
            </div>
            <div className={`${part} pt-2.5 pb-4 lg:pt-4 lg:pb-5`}>
              <dt className={fieldName}>Message</dt>
              {message.lines.map(({ ask, answer }) => (
                <dd key={ask} className="mt-1 wrap-anywhere whitespace-pre-wrap">
                  <strong className="font-semibold">{ask}</strong>
                  {answer.includes("\n") ? "\n" : " "}
                  {answer}
                </dd>
              ))}
            </div>
          </dl>
          <p className={`${part} py-3 text-pretty lg:py-4`}>
            {fits
              ? "Nothing opens? Copy the message and paste it into an email to me."
              : "This message is too long for a link to carry. Copy it first, then paste it into the email."}
          </p>
        </div>
        <div className="relative mt-4 grid gap-2.5 lg:mt-6 lg:flex lg:gap-3">
          {fits ? null : copy}
          <a href={app} className={fits ? dark : light}>
            Open in my email app
          </a>
          {/* Phones open Gmail's inbox instead of a new email, and their email app may be Gmail anyway. */}
          <a href={gmail} target="_blank" rel="noopener" className={`${light} pointer-coarse:hidden`}>
            Open in Gmail
          </a>
          {fits ? copy : null}
          <button type="button" onClick={open} className={`${light} lg:ml-auto`}>
            Change something
          </button>
        </div>
      </div>
    </>
  );
}
