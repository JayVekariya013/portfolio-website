"use client";

import { useEffect, useState } from "react";

type State = "ready" | "copied" | "failed";

const label: Record<State, string> = {
  ready: "Copy email",
  copied: "Copied",
  failed: "Copy failed",
};

export function CopyEmail({ email }: { email: string }) {
  const [state, setState] = useState<State>("ready");

  useEffect(() => {
    if (state === "ready") return;
    const timer = setTimeout(() => setState("ready"), 2500);
    return () => clearTimeout(timer);
  }, [state]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setState("copied");
    } catch {
      setState("failed");
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={copy}
        className="needs-js min-h-12 min-w-36 cursor-pointer border-2 border-white px-5 font-semibold text-white hover:bg-white hover:text-ink"
      >
        {label[state]}
      </button>
      <span role="status" className="sr-only">
        {state === "ready" ? "" : label[state]}
      </span>
    </>
  );
}
