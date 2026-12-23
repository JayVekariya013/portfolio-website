import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Education, Jobs } from "@/components/history";
import { PrintButton } from "@/components/print-button";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Resume",
  description:
    "Resume of Jay Vekariya, a full-stack software engineer in Ahmedabad, India, with 1.5+ years in Node.js, TypeScript, React and PostgreSQL.",
  alternates: { canonical: "/resume" },
};

export default function Resume() {
  return (
    <article className="resume wrap pt-6 sm:pt-10">
      <p className="text-[0.9375rem] sm:text-[1.0625rem]">
        {site.role}, {site.place}
      </p>
      <h1 className="display mt-3 text-h1 print:mt-1">{site.name}</h1>
      <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-3 print:mt-3">
        <a href={`mailto:${site.email}`}>{site.email}</a>
        <a href={site.linkedin}>linkedin.com/in/jayvekariya013</a>
        <a href={site.github}>github.com/JayVekariya013</a>
        <PrintButton />
      </div>

      <Section title="Summary">
        <p className="measure">
          I build backends designed not to drop orders and AI pipelines that check their own work. I
          have 1.5+ years of experience, and I like owning a problem from the client&rsquo;s request
          to the running system.
        </p>
      </Section>

      <Section title="Skills">
        <p className="measure">
          <strong className="font-semibold">Main:</strong> Node.js, TypeScript, Express.js, React,
          PostgreSQL, RabbitMQ, Docker
        </p>
        <p className="measure mt-1">
          <strong className="font-semibold">Also used:</strong> NestJS, GraphQL, MongoDB, MySQL,
          Angular, Tailwind CSS, Python, and GitHub Actions in my own projects
        </p>
      </Section>

      <Section
        title="Experience"
        intro={
          <>
            <h3 className="display text-[1.0625rem] print:text-[1.1875rem]">
              Communication Crafts, Ahmedabad
            </h3>
            <div className="mt-1">
              <Jobs />
            </div>
          </>
        }
        columns
      >
        <Entry title="Order management system for an e-commerce client">
          <li>
            Designed the architecture, the database schema and the API. Built the backend and a
            basic React frontend.
          </li>
          <li>
            Each order is stored exactly as it arrived, queued in RabbitMQ and created afterwards.
            The system recognises duplicates by the channel&rsquo;s order ID and retries a failed
            order three times.
          </li>
          <li>
            Orders come from several channels, and users set the field mapping for each one
            themselves. Connected the warehouse system and the courier partners.
          </li>
          <li>Designed audit logs, activity tracking and live notifications with Socket.io.</li>
          <Tools>Express.js, PostgreSQL, RabbitMQ, JWT login and React, in a team of five</Tools>
        </Entry>

        <Entry title="Shopify platform for the same client">
          <li>
            The only developer: research, architecture, backend, React frontend, Docker setup and
            unit tests.
          </li>
          <li>
            Built so that other sellers could register and sell on the client&rsquo;s store.
            Finished and tested, but the client dropped the idea, so it never went live.
          </li>
          <li>Ran the demos for the client and handled feedback and issues.</li>
          <Tools>
            Node.js, Express.js, TypeScript, PostgreSQL, React, Shopify GraphQL API, RabbitMQ,
            Docker
          </Tools>
        </Entry>

        <Entry title="Other client work">
          <li>
            Moved a legacy app from Angular 10 to Angular 20 and made the client&rsquo;s frontend
            changes.
          </li>
          <li>
            Social media marketing module: built the OAuth connection to users&rsquo; Facebook and
            Instagram accounts, uploads to them from the platform, and a view of their analytics.
          </li>
          <li>
            Microservices platform: admin panel features, APIs and bug fixes in a team of eight.
          </li>
        </Entry>
      </Section>

      <Section title="My own projects" columns>
        <Entry title="AI content pipeline">
          <li>
            Makes short videos and publishes them on YouTube: more than 100 public ones between 2 and
            22 December 2026.
          </li>
          <li>
            I took over an early version from a collaborator and extended it with AI coding tools:
            Hindi narration, three art styles, safe publishing, scheduling, scoring, long videos and
            about 50 automated tests.
          </li>
          <Tools>
            Node.js, Claude Code in headless mode, Playwright MCP, YouTube APIs, Remotion, Gemini
            text-to-speech, Telegram
          </Tools>
        </Entry>
        <Entry title="Stock scanner">
          <li>
            A Python job on GitHub Actions that scans about 2,600 Indian stocks after the market
            closes and emails a report.
          </li>
        </Entry>
        <Entry title="Indian Day Trader skill">
          <li>
            12 Claude skills for practising day trading with paper money. It is my India version of
            Jake Schincariol&rsquo;s MIT-licensed pack.{" "}
            <a href="https://github.com/JayVekariya013/indian-day-trader-skill">See it on GitHub</a>
          </li>
        </Entry>
      </Section>

      <Section title="Education">
        <Education />
      </Section>

      <Section title="Awards">
        <p>Emerging Talent of the Year 2026 at Communication Crafts</p>
        <p>Four monthly WOW awards</p>
      </Section>

      <Section title="Languages">
        <p>English, Hindi and Gujarati</p>
      </Section>

      <Section title="Outside work">
        <p className="measure">
          Badminton, cricket and pickleball. I also volunteered for two years at a community
          kitchen, serving meals.
        </p>
      </Section>
    </article>
  );
}

type SectionProps = {
  title: string;
  /** Goes under the title on a laptop, and above the rest everywhere else. */
  intro?: ReactNode;
  /** Two columns of entries on a laptop. */
  columns?: boolean;
  children: ReactNode;
};

function Section({ title, intro, columns, children }: SectionProps) {
  return (
    <section className="mt-10 grid gap-x-12 gap-y-3 border-t-2 border-ink pt-6 sm:grid-cols-[11rem_1fr] lg:grid-cols-[1fr_2fr] lg:grid-rows-[auto_1fr] print:mt-2 print:grid-cols-[9.5rem_1fr] print:gap-x-5 print:pt-2.5">
      <h2 className="display text-[1.375rem] print:text-[1.1875rem]">{title}</h2>
      {intro ? <div className="lg:col-start-1 lg:mt-1">{intro}</div> : null}
      <div
        className={`min-w-0 sm:col-start-2 lg:row-span-2 lg:row-start-1 ${columns ? "gap-x-12 lg:columns-2" : ""}`}
      >
        {children}
      </div>
    </section>
  );
}

function Entry({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mt-7 break-inside-avoid first:mt-0 print:mt-2">
      <h3 className="font-semibold text-balance">{title}</h3>
      <ul className="measure mt-1 list-disc space-y-1 pl-5 print:space-y-0">{children}</ul>
    </div>
  );
}

function Tools({ children }: { children: ReactNode }) {
  return <li className="-ml-5 list-none text-grey">Built with {children}</li>;
}
