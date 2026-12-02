import { techStack } from "~/data/site";
import { generateOGImageResponse, OG_IMAGE_SIZE } from "~/lib/og-template";

export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return generateOGImageResponse({
    title: "Colophon",
    line: "How this site is built — stack, structure, and decisions.",
    facts: techStack.slice(0, 4).map((item) => item.name),
  });
}
