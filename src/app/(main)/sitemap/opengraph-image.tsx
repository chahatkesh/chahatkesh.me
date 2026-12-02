import { generateOGImageResponse, OG_IMAGE_SIZE } from "~/lib/og-template";

export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return generateOGImageResponse({
    title: "Sitemap",
    line: "Every public URL, in the same order as the XML sitemap.",
    facts: ["Projects", "Writing", "Experience"],
  });
}
