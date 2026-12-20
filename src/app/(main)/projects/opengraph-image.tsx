import { projects } from "~/data/projects";
import {
  generateOGImageResponse,
  ogCount,
  OG_IMAGE_SIZE,
} from "~/lib/og-template";

export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return generateOGImageResponse({
    title: "Projects",
    line: "Web apps, tools, and experiments — AI products to open source.",
    facts: [ogCount(projects.length, "project"), "AI products", "Open source"],
  });
}
