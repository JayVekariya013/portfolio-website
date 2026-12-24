"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** A link in the top bar. A thick line marks the page you are on. */
export function NavLink({ href, className, children }: { href: string; className: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={usePathname() === href ? "page" : undefined}
      className={`${className} aria-[current=page]:shadow-[inset_0_-3px] aria-[current=page]:no-underline`}
    >
      {children}
    </Link>
  );
}
