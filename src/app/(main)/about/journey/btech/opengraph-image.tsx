import { btechCourses } from "~/data/btech-courses";
import {
  generateOGImageResponse,
  ogCount,
  OG_IMAGE_SIZE,
} from "~/lib/og-template";

export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default async function Image() {
  const courses = btechCourses.reduce(
    (total, semester) => total + semester.courses.length,
    0,
  );

  return generateOGImageResponse({
    eyebrow: "Education",
    title: "BTech at NIT Jalandhar",
    line: "Instrumentation and Control Engineering.",
    facts: [
      ogCount(btechCourses.length, "semester"),
      ogCount(courses, "course"),
    ],
  });
}
