import { youtubeVideos } from "~/data/youtube";
import {
  generateOGImageResponse,
  ogCount,
  OG_IMAGE_SIZE,
} from "~/lib/og-template";

export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return generateOGImageResponse({
    title: "Videos",
    line: "Tutorials, talks, and builds on YouTube.",
    facts: [ogCount(youtubeVideos.length, "video"), "YouTube"],
  });
}
