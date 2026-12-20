import { notFound } from "next/navigation";
import { monthlyChangelog, getChangelogEntry } from "~/data/changelog";
import {
  generateOGImageResponse,
  ogCount,
  OG_IMAGE_SIZE,
} from "~/lib/og-template";
import { formatMonth } from "../_shared";

export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

type Props = {
  params: Promise<{ month: string }>;
};

export async function generateStaticParams() {
  return monthlyChangelog.map((entry) => ({ month: entry.month }));
}

export default async function Image({ params }: Props) {
  const { month } = await params;
  const entry = getChangelogEntry(month);

  if (!entry) {
    notFound();
  }

  return generateOGImageResponse({
    eyebrow: "Changelog",
    title: entry.title,
    line: entry.summary,
    facts: [
      formatMonth(entry.month),
      ogCount(entry.stats.commits, "commit"),
      ogCount(entry.stats.files, "file"),
    ],
  });
}
