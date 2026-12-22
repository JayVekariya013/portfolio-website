import type { Metadata } from "next";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  // A first page to deploy. Search engines can wait for the real one.
  robots: { index: false },
};

export default function Home() {
  return (
    <main className="px-4 py-16 sm:px-10 sm:py-24">
      <h1 className="display text-[clamp(2.25rem,8vw,5.5rem)]">{site.name}</h1>
      <p className="mt-4">
        {site.role}, {site.place}
      </p>
      <ul className="mt-10 grid gap-2">
        <li>
          <a href={`mailto:${site.email}`}>{site.email}</a>
        </li>
        <li>
          <a href={site.linkedin}>LinkedIn</a>
        </li>
        <li>
          <a href={site.github}>GitHub</a>
        </li>
      </ul>
    </main>
  );
}
