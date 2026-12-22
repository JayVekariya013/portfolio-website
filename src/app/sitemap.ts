import type { MetadataRoute } from "next";
import { baseUrl, pages } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map((path) => ({ url: new URL(path, baseUrl).href }));
}
