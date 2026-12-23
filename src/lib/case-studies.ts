/** The case studies, in the order the home page shows them. */
export const caseStudies = [
  {
    href: "/work/order-system",
    title: "An order system designed so no order is lost",
    kind: "Client work",
  },
  {
    href: "/work/ai-pipeline",
    title: "An AI pipeline that researches, writes, checks and publishes video",
    kind: "Side project",
  },
  {
    href: "/work/shopify-platform",
    title: "A Shopify platform I built on my own",
    kind: "Client work",
  },
] as const;

export type CaseStudyPath = (typeof caseStudies)[number]["href"];
