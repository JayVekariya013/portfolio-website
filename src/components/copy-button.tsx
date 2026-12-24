"use client";

import { useEffect, useState } from "react";

type CopyButtonProps = {
  /** What it copies. */
  text: string;
  label: string;
  className: string;
};

export function CopyButton({ text, label, className }: CopyButtonProps) {
  const [result, setResult] = useState<"Copied" | "Copy failed">();

  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => setResult(undefined), 2500);
    return () => clearTimeout(timer);
  }, [result]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setResult("Copied");
    } catch {
      setResult("Copy failed");
    }
  }

  return (
    <>
      <button type="button" onClick={copy} className={`needs-js cursor-pointer font-semibold ${className}`}>
        {result ?? label}
      </button>
      <span role="status" className="sr-only">
        {result}
      </span>
    </>
  );
}
