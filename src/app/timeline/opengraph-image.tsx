import { generateOGImageResponse, OG_IMAGE_SIZE } from "~/lib/og-template";

export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return generateOGImageResponse({
    title: "The Record",
    line: "Work, projects, writing, and life on one map.",
    facts: ["Experience", "Projects", "Writing"],
  });
}
