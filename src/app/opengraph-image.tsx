import { previewImage, previewSize } from "@/lib/preview-image";
import { site } from "@/lib/site";

export const alt =
  "Jay Vekariya, Full-Stack Software Engineer. I build backends designed not to drop orders and AI pipelines that check their own work.";
export const size = previewSize;
export const contentType = "image/png";

export default function Image() {
  return previewImage({
    kicker: `${site.role}, ${site.place}`,
    title: "I build backends designed not to drop orders and AI pipelines that check their own work.",
    titleSize: 64,
    parcels: "waiting",
    ground: "white",
    strip: "blue",
  });
}
