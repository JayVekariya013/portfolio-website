import { previewImage, previewSize } from "@/lib/preview-image";
import { site } from "@/lib/site";

export const alt =
  "Resume of Jay Vekariya, Full-Stack Software Engineer: Node.js, TypeScript, React, PostgreSQL, RabbitMQ and Docker.";
export const size = previewSize;
export const contentType = "image/png";

export default function Image() {
  return previewImage({
    kicker: `Resume: ${site.role}, ${site.place}`,
    title: "Node.js, TypeScript, React, PostgreSQL, RabbitMQ and Docker",
    titleSize: 76,
    parcels: "created",
    ground: "white",
    strip: "ink",
  });
}
