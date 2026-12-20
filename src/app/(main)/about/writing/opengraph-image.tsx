import { generateWritingOGImage } from "~/lib/writing-og";
import { ogCount, OG_IMAGE_SIZE } from "~/lib/og-template";
import { getWritingEntries } from "~/lib/writing";

export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default async function Image() {
  const entries = await getWritingEntries();

  return generateWritingOGImage({
    slug: "writing",
    title: "Writing",
    subtitle:
      "Lessons, open questions, and reflections worth carrying forward.",
    facts: [ogCount(entries.length, "essay")],
  });
}
