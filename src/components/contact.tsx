import Link from "next/link";
import { site } from "@/lib/site";
import { CopyButton } from "./copy-button";
import { ParcelRow } from "./parcel-row";

/** The last thing on every page but the hire page. The parcels here are white: all created. */
export function Contact() {
  return (
    <footer id="contact" className="mt-20 sm:mt-28 print:hidden">
      <ParcelRow state="created" />
      <div className="on-ink bg-ink text-white">
        <div className="wrap pt-14 pb-16 sm:pt-20 sm:pb-24">
          <h2 className="display max-w-[15.5em] text-h2">
            Have a system that can&rsquo;t drop anything?
          </h2>
          <p className="mt-8 sm:mt-10">
            <EmailAddress className="text-[clamp(1rem,5.55vw,4.25rem)]" />
          </p>
          <ContactLinks />
        </div>
      </div>
    </footer>
  );
}

/** The next two are for a dark ground. The hire page uses them too. */
export function EmailAddress({ className }: { className: string }) {
  return (
    <a
      href={`mailto:${site.email}`}
      className={`display inline-block text-white decoration-blue ${className}`}
    >
      {site.email}
    </a>
  );
}

const link = "inline-flex min-h-11 items-center text-white";

export function ContactLinks() {
  return (
    <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
      <CopyButton
        text={site.email}
        label="Copy email"
        className="min-h-12 min-w-36 border-2 border-white px-5 text-white hover:bg-white hover:text-ink"
      />
      <ul className="flex gap-x-8">
        <li>
          <a href={site.linkedin} className={link}>
            LinkedIn
          </a>
        </li>
        <li>
          <a href={site.github} className={link}>
            GitHub
          </a>
        </li>
        <li>
          <Link href="/resume" className={link}>
            Resume
          </Link>
        </li>
      </ul>
    </div>
  );
}
