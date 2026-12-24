import Link from "next/link";
import { site } from "@/lib/site";
import { NavLink } from "./nav-link";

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
          <li className="hidden sm:block">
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
            <NavLink href="/resume" className={item}>
              Resume
            </NavLink>
          </li>
          <li>
            <NavLink href="/hire" className={`${item} font-semibold`}>
              Hire me
            </NavLink>
          </li>
        </ul>
      </nav>
    </header>
  );
}
