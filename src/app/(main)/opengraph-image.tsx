import config from "~/config";
import { generateOGImageResponse, OG_IMAGE_SIZE } from "~/lib/og-template";

export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return generateOGImageResponse({
    title: config.appName,
    line: config.appDesignation,
    facts: ["NIT Jalandhar", "AI products", "Co-founded Layr"],
  });
}
