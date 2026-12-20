import { notFound } from "next/navigation";
import { generateOGImageResponse, OG_IMAGE_SIZE } from "~/lib/og-template";
import {
  formatStackUsageCounts,
  getAllStacks,
  getStackBySlug,
  getStackCategoryLabel,
  getStackUsage,
  getStackYearSpan,
} from "~/lib/stack-utils";

export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

type Props = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function Image({ params }: Props) {
  const { slug } = await params;
  const stack = getStackBySlug(slug);

  if (!stack) {
    notFound();
  }

  const usage = formatStackUsageCounts(getStackUsage(stack.name));
  const years = getStackYearSpan(stack.name);

  return generateOGImageResponse({
    eyebrow: getStackCategoryLabel(stack.category),
    title: stack.name,
    line: stack.subtitle,
    facts: [usage, years ?? ""].filter(Boolean),
  });
}

export async function generateStaticParams() {
  return getAllStacks().map((stack) => ({
    slug: stack.slug,
  }));
}
