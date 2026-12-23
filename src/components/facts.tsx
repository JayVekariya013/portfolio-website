import type { ReactNode } from "react";

export type Fact = {
  label: string;
  /** A few words under the label. */
  note?: string;
  value: ReactNode;
};

/** Labels on the left, facts on the right, a line between each pair. */
export function Facts({ facts }: { facts: Fact[] }) {
  return (
    <dl className="border-t-2 border-ink">
      {facts.map(({ label, note, value }) => (
        <div
          key={label}
          className="grid gap-x-12 gap-y-1 border-b-2 border-ink py-5 sm:grid-cols-[11rem_1fr] lg:grid-cols-2"
        >
          <dt>
            <span className="display text-[1.0625rem]">{label}</span>
            {note ? <span className="mt-1 block text-grey">{note}</span> : null}
          </dt>
          <dd className="measure">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
