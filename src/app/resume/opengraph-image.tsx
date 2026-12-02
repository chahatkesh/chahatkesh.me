import { generateOGImageResponse, OG_IMAGE_SIZE } from "~/lib/og-template";
import config from "~/config";

export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return generateOGImageResponse({
    title: "Resume",
    line: config.appDesignation,
    facts: ["Layr", "Zenbase", "NIT Jalandhar"],
  });
}
