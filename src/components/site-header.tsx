import Link from "next/link";
import { site } from "@/lib/site";

const item = "flex min-h-11 items-center text-ink no-underline hover:underline";

export function SiteHeader() {
  return (
    <header className="wrap print:hidden">
      <nav
        aria-label="Main"
        className="flex min-h-16 items-center justify-between gap-4"
      >
        <Link href="/" className={`${item} display text-[1.125rem]`}>
          {site.name}
        </Link>
        <ul className="flex gap-5 sm:gap-8">
          <li>
            <Link href="/#work" className={item}>
              Work
            </Link>
          </li>
          <li className="hidden sm:block">
            <Link href="/#about" className={item}>
              About
            </Link>
          </li>
          <li>
            <Link href="/resume" className={item}>
              Resume
            </Link>
          </li>
          <li className="hidden sm:block">
            <a href={site.github} className={item}>
              GitHub
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
}
