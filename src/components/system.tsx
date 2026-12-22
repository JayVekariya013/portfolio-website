import Link from "next/link";
import type { ReactNode } from "react";
import { Label } from "./label";

type Props = {
  title: string;
  /** Leave out until the case study has its own page. */
  href?: string;
  kind: "Client work" | "Side project";
  part: string;
  builtWith: string;
  children: ReactNode;
  extra?: ReactNode;
};

/** One full-width row on the home page. */
export function System({ title, href, kind, part, builtWith, children, extra }: Props) {
  return (
    <article className="border-t-2 border-ink py-8 sm:py-12">
      <div className="grid gap-x-12 gap-y-5 lg:grid-cols-2">
        <div>
          <h3 className="display max-w-[14.5em] text-h3">{title}</h3>
          <p className="mt-3 text-grey">{kind}</p>
        </div>
        <div>
          <p className="measure">{children}</p>
          {href ? (
            <p className="mt-3">
              <Link href={href} className="inline-flex min-h-11 items-center font-semibold">
                Read how it works<span className="sr-only">: {title}</span>
              </Link>
            </p>
          ) : null}
          <div className="mt-6">
            <Label
              fields={[
                { label: "My part", value: part },
                { label: "Built with", value: builtWith },
              ]}
            />
          </div>
        </div>
      </div>
      {extra ? <div className="mt-8 sm:mt-10">{extra}</div> : null}
    </article>
  );
}
