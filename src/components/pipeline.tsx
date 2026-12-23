import { pipelineSteps } from "@/lib/pipeline-steps";

/** The 14 steps as a strip, with the two checks marked in cardboard. */
export function Pipeline() {
  return (
    <div>
      <ol className="grid grid-cols-2 border-t-2 border-l-2 border-ink sm:grid-cols-7 2xl:grid-cols-14">
        {pipelineSteps.map(({ name, mark }, i) => (
          <li
            key={name}
            className={`flex items-baseline gap-2 border-r-2 border-b-2 border-ink px-2.5 py-2.5 sm:block sm:py-3 ${mark === "check" ? "bg-card font-semibold" : ""} ${mark === "off" ? "text-grey" : ""}`}
          >
            <span className="inline-block w-5 text-[0.875rem] tabular-nums sm:block">{i + 1}</span>
            {name}
            {mark === "off" ? " (off)" : ""}
          </li>
        ))}
      </ol>
      <p className="measure mt-3 text-[0.9375rem] text-grey">
        The two checks are marked. The approval step exists, but it is switched off right now.
      </p>
    </div>
  );
}
