import Link from "next/link";
import { site } from "@/lib/site";
import { CopyEmail } from "./copy-email";
import { ParcelRow } from "./parcel-row";

const link = "inline-flex min-h-11 items-center text-white";

/** The last thing on every page. The parcels here are white: all created. */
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
            <a
              href={`mailto:${site.email}`}
              className="display inline-block text-[clamp(1.25rem,5.55vw,4.25rem)] text-white decoration-blue"
            >
              {site.email}
            </a>
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
            <CopyEmail email={site.email} />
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
        </div>
      </div>
    </footer>
  );
}
