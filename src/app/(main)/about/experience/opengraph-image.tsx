import { experiences } from "~/data/experience";
import { generateOGImageResponse, OG_IMAGE_SIZE } from "~/lib/og-template";

export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default async function Image() {
  const employers = [
    ...new Set(experiences.map((experience) => experience.employer)),
  ].slice(0, 3);

  return generateOGImageResponse({
    title: "Experience",
    line: "Roles, what I built, and what came out of them.",
    facts: employers,
  });
}
