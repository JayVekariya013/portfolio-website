import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <section className="wrap pt-6 sm:pt-10">
      <p>Error 404</p>
      <h1 className="display mt-3 max-w-[14em] text-h1">There is no page at this address.</h1>
      <p className="measure mt-5">
        The link may be old, or there may be a typo in it. These two will work:
      </p>
      <ul className="mt-4 flex gap-8 font-semibold">
        <li>
          <Link href="/" className="inline-flex min-h-11 items-center">
            Home
          </Link>
        </li>
        <li>
          <Link href="/resume" className="inline-flex min-h-11 items-center">
            Resume
          </Link>
        </li>
      </ul>
    </section>
  );
}
