import { generateOGImageResponse, OG_IMAGE_SIZE } from "~/lib/og-template";

export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return generateOGImageResponse({
    title: "About",
    line: "Figuring things out, making things, and seeing where an idea can go.",
    facts: ["NIT Jalandhar", "Product", "Engineering"],
  });
}
