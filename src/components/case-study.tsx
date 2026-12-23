import type { ReactNode } from "react";
import { Label, type Field } from "./label";

/** The frame around a case study. The words live in the MDX file. */
export function CaseStudy({ children }: { children: ReactNode }) {
  return <article className="wrap pt-6 sm:pt-10">{children}</article>;
}

export function KeyFacts({ fields }: { fields: Field[] }) {
  return (
    <div className="mt-8 sm:mt-12">
      <Label fields={fields} />
    </div>
  );
}

/** One part of the story: its heading on the left, the text beside it. */
export function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-12 grid gap-x-12 gap-y-5 border-t-2 border-ink pt-8 sm:mt-16 lg:grid-cols-2">
      <h2 className="display max-w-[12.5em] text-h3">{title}</h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

/** A picture that needs the whole width of the page. */
export function Figure({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <figure className="mt-12 border-t-2 border-ink pt-8 sm:mt-16">
      {children}
      <figcaption className="measure mt-6 text-grey">{caption}</figcaption>
    </figure>
  );
}
