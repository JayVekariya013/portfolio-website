import { previewImage, previewSize } from "@/lib/preview-image";

export const alt = "Case study by Jay Vekariya: a Shopify platform I built on my own.";
export const size = previewSize;
export const contentType = "image/png";

export default function Image() {
  return previewImage({
    kicker: "Case study: TypeScript, React and Shopify’s GraphQL API",
    title: "A Shopify platform I built on my own",
    titleSize: 104,
    parcels: "created",
    ground: "blue",
    strip: "ink",
  });
}
