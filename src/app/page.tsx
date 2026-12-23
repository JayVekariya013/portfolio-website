import type { Metadata } from "next";
import Link from "next/link";
import { Facts } from "@/components/facts";
import { Education, Jobs } from "@/components/history";
import { OrderScenes } from "@/components/order-scenes";
import { ParcelRow } from "@/components/parcel-row";
import { Pipeline } from "@/components/pipeline";
import { System } from "@/components/system";
import { baseUrl, site } from "@/lib/site";

export const metadata: Metadata = {
  description:
    "I build backends designed not to drop orders and AI pipelines that check their own work. Full-stack engineer working with Node.js, TypeScript, React and PostgreSQL.",
  alternates: { canonical: "/" },
};

/** Tells search engines who this site is about. */
const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  jobTitle: site.role,
  url: baseUrl,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Ahmedabad",
    addressRegion: "Gujarat",
    addressCountry: "IN",
  },
  knowsLanguage: ["en", "hi", "gu"],
  sameAs: [site.linkedin, site.github],
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }}
      />
      <Opening />
      <Demo />
      <Systems />
      <About />
    </>
  );
}

function Opening() {
  return (
    <section>
      <div className="wrap pt-6 pb-8 sm:pt-10 sm:pb-10 short:pt-4 short:pb-7">
        <p className="text-[0.9375rem] sm:text-[1.0625rem]">
          {site.role}, {site.place}
        </p>
        <h1 className="display mt-3 max-w-[22.5em] text-h1">
          I build backends designed not to drop orders and AI pipelines that check their own work.
        </h1>
        <p className="mt-5 max-w-[32em] text-balance sm:mt-6">
          1.5+ years with Node.js, TypeScript, React and PostgreSQL. I like owning a problem from
          the client&rsquo;s request to the running system.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-3">
          <Link
            href="/work/order-system"
            className="inline-flex min-h-13 items-center bg-ink px-6 font-semibold text-white no-underline hover:bg-link"
          >
            See how the order system works
          </Link>
          <Link href="/resume" className="inline-flex min-h-11 items-center font-semibold">
            Resume
          </Link>
        </div>
      </div>
      <ParcelRow state="waiting" />
    </section>
  );
}

function Demo() {
  return (
    <section aria-labelledby="demo" className="bg-blue">
      <div className="wrap pt-8 pb-12 sm:pt-10 sm:pb-16 short:pt-7">
        <h2 id="demo" className="display text-h2">
          200 orders arrive in two seconds. Do any get lost?
        </h2>
        <p className="measure mt-3">Both sides get the same orders and have the same 8 workers.</p>
        <div className="mt-8 sm:mt-10">
          <OrderScenes />
        </div>
        <div className="mt-10 grid gap-x-12 gap-y-4 lg:grid-cols-2">
          <p className="display text-[1.25rem] leading-snug sm:text-[1.5rem]">
            Without a queue, 104 orders were created and 96 timed out. With one, all 200 were
            created.
          </p>
          <p className="measure text-[0.9375rem]">
            This is how a simplified simulation with made-up orders ends. A sender gives up after 5
            seconds, the limit Shopify sets for webhooks. Shopify would retry a failed one, but then
            you depend on its retries.
          </p>
        </div>
      </div>
    </section>
  );
}

function Systems() {
  return (
    <section id="work" className="wrap pt-16 sm:pt-24">
      <h2 className="display text-h2">Three systems I&rsquo;ve worked on</h2>
      <div className="mt-8 sm:mt-12">
        <System
          title="An order system designed so no order is lost"
          href="/work/order-system"
          kind="Client work"
          part="Architecture, database schema, API, backend and a basic React frontend, in a team of 5 developers"
          builtWith="Express.js, PostgreSQL, RabbitMQ, React"
        >
          An e-commerce client needed one place to receive, manage and track orders from several
          channels. Each new order is stored exactly as it arrived, then queued, and only then
          created. If that fails, the system tries three more times. After that it marks the order
          as failed, so a person can retry it.
        </System>
        <System
          title="An AI pipeline that researches, writes, checks and publishes video"
          kind="Side project"
          part="I took over an early version from a collaborator and extended it with AI coding tools: Hindi narration, three art styles, safe publishing, scheduling, scoring, long videos and about 50 automated tests"
          builtWith="Node.js, Claude Code in headless mode, Playwright MCP, YouTube APIs, Remotion, Gemini text-to-speech"
          extra={<Pipeline />}
        >
          A Node.js program that makes short videos and publishes them on YouTube: more than 100
          public ones between 2 and 22 December 2026. The model has to search the web before it
          judges a claim in a script. A second model session looks at frames from the video and
          fixes broken scenes before the final render.
        </System>
        <System
          title="A Shopify platform I built on my own"
          kind="Client work"
          part="The only developer: research, architecture, backend, React frontend, Docker setup, unit tests and client demos"
          builtWith="Node.js, Express.js, TypeScript, PostgreSQL, React, Shopify GraphQL API, RabbitMQ, Docker"
        >
          My client wanted other sellers to register and sell their products on the client&rsquo;s
          store. I built the platform to work with products and orders through Shopify&rsquo;s
          GraphQL API, react to webhooks and pass events through RabbitMQ. Development and testing
          were finished, but then the client dropped the idea, so it never went live.
        </System>
      </div>
    </section>
  );
}

function About() {
  return (
    <section id="about" className="wrap pt-16 sm:pt-24">
      <h2 className="display text-h2">About</h2>
      <div className="mt-8 sm:mt-12">
        <Facts
          facts={[
            {
              label: "Experience",
              value: (
                <>
                  <p>Communication Crafts, Ahmedabad</p>
                  <Jobs />
                </>
              ),
            },
            { label: "Education", value: <Education /> },
            {
              label: "Awards",
              value:
                "Emerging Talent of the Year 2026 at Communication Crafts, and four monthly WOW awards",
            },
            { label: "Languages", value: "English, Hindi and Gujarati" },
            {
              label: "Outside work",
              value:
                "I play badminton, cricket and pickleball. I also volunteered for two years at a community kitchen, serving meals.",
            },
          ]}
        />
      </div>
    </section>
  );
}
