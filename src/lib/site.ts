import { caseStudies } from "./case-studies";

/** Facts about the site's owner that more than one page needs. */
export const site = {
  name: "Jay Vekariya",
  role: "Full-Stack Software Engineer",
  place: "Ahmedabad, India",
  email: "jayvekariya013@gmail.com",
  linkedin: "https://www.linkedin.com/in/jayvekariya013",
  github: "https://github.com/JayVekariya013",
} as const;

/**
 * Where this build will be served. Vercel sets these variables by itself.
 * NEXT_PUBLIC_SITE_URL wins, for a custom domain on another host.
 */
function findBaseUrl(): string {
  const host =
    process.env.VERCEL_ENV === "preview"
      ? process.env.VERCEL_BRANCH_URL
      : process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return (
    process.env.NEXT_PUBLIC_SITE_URL ??
    (host ? `https://${host}` : "http://localhost:3000")
  );
}

export const baseUrl = findBaseUrl();

/** Every page people can open, in the order the sitemap lists them. */
export const pages = ["/", ...caseStudies.map(({ href }) => href), "/resume", "/hire"];
