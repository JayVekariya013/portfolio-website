import Link from "next/link";
import type { ReactNode } from "react";
import { caseStudies, type CaseStudyPath } from "@/lib/case-studies";
import { Label, type Field } from "./label";

/** The frame around a case study. The words live in the MDX file. */
export function CaseStudy({ path, children }: { path: CaseStudyPath; children: ReactNode }) {
  const here = caseStudies.findIndex(({ href }) => href === path);
  const next = caseStudies[(here + 1) % caseStudies.length];
  return (
    <>
      <article className="wrap pt-6 sm:pt-10">{children}</article>
      <nav aria-label="Next case study" className="wrap mt-12 sm:mt-16">
        <div className="grid items-baseline gap-x-12 gap-y-2 border-t-2 border-ink pt-8 lg:grid-cols-2">
          <p className="display text-h3">Next case study</p>
          <Link href={next.href} className="measure inline-flex min-h-11 items-center font-semibold">
            {next.title}
          </Link>
        </div>
      </nav>
    </>
  );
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
