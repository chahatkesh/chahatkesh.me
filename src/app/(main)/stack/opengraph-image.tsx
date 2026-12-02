import { STACK_CATEGORIES } from "~/data/stack";
import { generateOGImageResponse, OG_IMAGE_SIZE } from "~/lib/og-template";

export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return generateOGImageResponse({
    title: "What I Build With",
    line: "Languages, frameworks, and tools behind the work.",
    facts: STACK_CATEGORIES.map((category) => category.label),
  });
}
