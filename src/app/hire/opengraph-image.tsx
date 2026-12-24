import { previewImage, previewSize } from "@/lib/preview-image";
import { site } from "@/lib/site";

export const alt =
  "Hire Jay Vekariya, Full-Stack Software Engineer. Be order 201. Send me a job, a project or a question.";
export const size = previewSize;
export const contentType = "image/png";

export default function Image() {
  return previewImage({
    kicker: `Hire me: ${site.role}, ${site.place}`,
    title: "Be order 201. Send me a job, a project or a question.",
    titleSize: 84,
    parcels: "waiting",
    ground: "white",
    strip: "ink",
  });
}
