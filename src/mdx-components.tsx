import type { MDXComponents } from "mdx/types";
import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";

/** How plain Markdown looks in a case study. */
const components: MDXComponents = {
  h1: (props) => <h1 className="display mt-3 max-w-[15.5em] text-h1" {...props} />,
  h3: (props) => <h3 className="display mt-8 text-[1.1875rem]" {...props} />,
  p: (props) => <p className="measure not-first:mt-4" {...props} />,
  ul: (props) => <ul className="measure list-disc space-y-2 pl-5 not-first:mt-4" {...props} />,
  ol: (props) => <ol className="measure list-decimal space-y-3 pl-6 not-first:mt-4" {...props} />,
  strong: (props) => <strong className="font-semibold" {...props} />,
  a: ({ href = "", ...props }: ComponentPropsWithoutRef<"a">) =>
    href.startsWith("/") ? <Link href={href} {...props} /> : <a href={href} {...props} />,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
