import { generateOGImageResponse, OG_IMAGE_SIZE } from "~/lib/og-template";

export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return generateOGImageResponse({
    title: "My Storyline",
    line: "The moments that shaped how I build. Not just the wins.",
    facts: ["Projects", "Hackathons", "Travel"],
  });
}
