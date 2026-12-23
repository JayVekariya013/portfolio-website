import { previewImage, previewSize } from "@/lib/preview-image";

export const alt =
  "Case study by Jay Vekariya: an AI pipeline that researches, writes, checks and publishes video.";
export const size = previewSize;
export const contentType = "image/png";

export default function Image() {
  return previewImage({
    kicker: "Case study: Node.js, Claude Code and YouTube",
    title: "An AI pipeline that researches, writes, checks and publishes video",
    titleSize: 72,
    parcels: "created",
    ground: "blue",
    strip: "ink",
  });
}
