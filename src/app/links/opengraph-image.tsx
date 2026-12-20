import { generateOGImageResponse, OG_IMAGE_SIZE } from "~/lib/og-template";

export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return generateOGImageResponse({
    title: "Links",
    line: "Resume, work, writing, and the places to reach me.",
    facts: ["Resume", "Projects", "GitHub", "LinkedIn"],
  });
}
