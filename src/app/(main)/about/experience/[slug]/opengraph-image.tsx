import { experiences } from "~/data/experience";
import { generateOGImageResponse, OG_IMAGE_SIZE } from "~/lib/og-template";
import { notFound } from "next/navigation";

export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

type Props = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function Image({ params }: Props) {
  const { slug } = await params;
  const experience = experiences.find((exp) => exp.slug === slug);

  if (!experience) {
    notFound();
  }

  const end =
    experience.end_date.toLowerCase() === "present"
      ? "Present"
      : experience.end_date;

  return generateOGImageResponse({
    eyebrow: "Experience",
    title: experience.role,
    line: experience.employer,
    facts: [
      experience.type,
      experience.location,
      `${experience.start_date} – ${end}`,
    ],
  });
}

export async function generateStaticParams() {
  return experiences.map((experience) => ({
    slug: experience.slug,
  }));
}
