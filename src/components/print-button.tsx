"use client";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="needs-js min-h-12 cursor-pointer border-2 border-ink px-5 font-semibold hover:bg-ink hover:text-white print:hidden"
    >
      Print or save as PDF
    </button>
  );
}
