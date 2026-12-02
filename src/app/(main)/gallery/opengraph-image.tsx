import { generateOGImageResponse, OG_IMAGE_SIZE } from "~/lib/og-template";

export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return generateOGImageResponse({
    title: "Gallery",
    line: "Captured as they happened.",
    facts: ["Trips", "Meet-ups", "Hackathons", "Places"],
  });
}
