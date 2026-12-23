import type { ReactNode } from "react";

export type Field = {
  label: string;
  value: ReactNode;
  /** In cardboard, like the checks in the AI pipeline. */
  marked?: boolean;
};

const columns: Record<number, string> = {
  2: "sm:grid-cols-2",
  3: "md:grid-cols-3",
  4: "sm:grid-cols-2 xl:grid-cols-4",
};

/** Facts laid out like a shipping label: a box with one field in each cell. */
export function Label({ fields }: { fields: Field[] }) {
  return (
    <dl className={`grid gap-0.5 border-2 border-ink bg-ink ${columns[fields.length] ?? ""}`}>
      {fields.map(({ label, value, marked }) => (
        <div key={label} className={`${marked ? "bg-card" : "bg-white"} px-4 pt-3 pb-4`}>
          <dt className="text-[0.9375rem] font-semibold">{label}</dt>
          <dd className="mt-1 text-[1rem] leading-normal text-pretty">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
