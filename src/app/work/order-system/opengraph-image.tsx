import { previewImage, previewSize } from "@/lib/preview-image";

export const alt = "Case study by Jay Vekariya: an order system designed so no order is lost.";
export const size = previewSize;
export const contentType = "image/png";

export default function Image() {
  return previewImage({
    kicker: "Case study: Node.js, PostgreSQL and RabbitMQ",
    title: "An order system designed so no order is lost",
    titleSize: 88,
    parcels: "created",
    ground: "blue",
    strip: "ink",
  });
}
