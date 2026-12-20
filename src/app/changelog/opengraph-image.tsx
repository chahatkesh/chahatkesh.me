import { monthlyChangelog } from "~/data/changelog";
import {
  generateOGImageResponse,
  ogCount,
  OG_IMAGE_SIZE,
} from "~/lib/og-template";
import { formatMonth } from "./_shared";

export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default async function Image() {
  const latest = [...monthlyChangelog].sort((a, b) =>
    b.month.localeCompare(a.month),
  )[0];

  return generateOGImageResponse({
    title: "Changelog",
    line: "What shipped to this site, month by month.",
    facts: [
      latest ? formatMonth(latest.month) : "",
      ogCount(monthlyChangelog.length, "month"),
    ],
  });
}
