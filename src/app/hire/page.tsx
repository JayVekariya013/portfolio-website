import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { ContactLinks, EmailAddress } from "@/components/contact";
import { HireParcel } from "@/components/hire-parcel";
import { ParcelRow } from "@/components/parcel-row";
import type { KindId } from "@/lib/hire";

export const metadata: Metadata = {
  title: "Hire me",
  description:
    "Hire Jay Vekariya for a job, a project or a few hours of help: backends, order systems, Shopify integrations, admin panels, Angular upgrades and websites.",
  alternates: { canonical: "/hire" },
};

export default function Hire() {
  return (
    <>
      <div className="relative overflow-x-clip">
        {/* On a laptop, the big parcel stands in front of the others. */}
        <div className="absolute inset-x-0 bottom-0 hidden lg:block">
          <ParcelRow state="waiting" />
        </div>
        <HireParcel know={know} />
      </div>
      <Ending />
    </>
  );
}

const evenings = "Evenings and weekends";

/** What a visitor should know first, for each kind of work. */
const know: Record<KindId, ReactNode> = {
  "full-time": (
    <Facts
      facts={{
        Role: "Full-Stack Engineer, with Node.js and React",
        Place:
          "On-site or hybrid in Ahmedabad or elsewhere in Gujarat. Remote in India, or abroad if the hours fit.",
        "Paid trial": "Happy to do one, on evenings and weekends",
        Read: (
          <>
            <Link href="/resume">My resume</Link>, or{" "}
            <Link href="/work/order-system">how the order system works</Link>
          </>
        ),
      }}
    />
  ),
  "part-time": (
    <Facts
      facts={{
        "Good for": "A team that needs the same hours from me every week",
        "When I work": evenings,
        Place: "Remote only",
      }}
    />
  ),
  project: (
    <Facts
      facts={{
        "I can help with": (
          <ul className="space-y-1">
            <li>
              Lost or double orders: <Link href="/work/order-system">order systems</Link>
            </li>
            <li>
              Systems that don&rsquo;t talk to each other:{" "}
              <Link href="/work/shopify-platform">Shopify and other integrations</Link>
            </li>
            <li>
              Too many spreadsheets: <Link href="/work/shopify-platform">admin panels</Link>
            </li>
            <li>
              No backend yet: <Link href="/work/order-system">APIs and databases</Link>
            </li>
            <li>
              An old Angular version: <Link href="/#smaller-work">upgrades</Link>
            </li>
            <li>No website yet: websites, like this one</li>
          </ul>
        ),
        "When I work on it": `${evenings}. My evening is the afternoon in London and the morning in New York.`,
        Price: "One fixed price, agreed before I start",
      }}
    />
  ),
  hours: (
    <Facts
      facts={{
        "Good for": "A bug, a small change, or work that is hard to describe yet",
        "When I work on it": evenings,
        Price: "Paid by the hour. You get an estimate before I start.",
      }}
    />
  ),
  other: (
    <Facts
      facts={{
        "Good for": "A question, an idea or open source",
        "More experienced than me?":
          "Give me advice. What would you change in my work, or on this site?",
      }}
    />
  ),
};

function Facts({ facts }: { facts: Record<string, ReactNode> }) {
  return (
    <dl className="mt-3 space-y-3 leading-snug">
      {Object.entries(facts).map(([label, value]) => (
        <div key={label}>
          <dt className="text-[0.9375rem] font-semibold">{label}</dt>
          <dd className="text-pretty">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

const promises = {
  Answer: "Within 1 day. If not, send it again. I recognise duplicates.",
  Calls: "Fine, once we have agreed on a time by email.",
  Languages:
    "English, Hindi or Gujarati. Any other language goes through customs, also known as a translator.",
};

/** The floor that the parcel stands on. It takes the place of the contact block on other pages. */
function Ending() {
  return (
    <section aria-labelledby="write" className="on-ink relative bg-ink text-white print:hidden">
      <div className="wrap pt-10 pb-16 sm:pt-14 sm:pb-20">
        <h2 id="write" className="font-semibold">
          Rather write yourself?
        </h2>
        <p className="mt-2">
          <EmailAddress className="text-[clamp(1rem,5.55vw,2.75rem)]" />
        </p>
        <ContactLinks />
        <dl className="mt-10 grid gap-x-12 gap-y-6 leading-snug sm:mt-14 md:grid-cols-3">
          {Object.entries(promises).map(([label, value]) => (
            <div key={label} className="border-t-2 border-white pt-3">
              <dt className="font-semibold">{label}</dt>
              <dd className="mt-1 text-pretty">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
