import { youtubeVideos } from "~/data/youtube";
import { generateOGImageResponse, OG_IMAGE_SIZE } from "~/lib/og-template";
import { notFound } from "next/navigation";

export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function Image({ params }: Props) {
  const { slug } = await params;
  const video = youtubeVideos.find((v) => v.slug === slug);

  if (!video) {
    notFound();
  }

  return generateOGImageResponse({
    eyebrow: "Video",
    title: video.title,
    line: video.description,
    facts: [video.durationFormatted, "YouTube"],
  });
}

export async function generateStaticParams() {
  return youtubeVideos.map((video) => ({
    slug: video.slug,
  }));
}
