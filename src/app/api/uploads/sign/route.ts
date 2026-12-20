import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth } from "~/lib/auth";
import { cloudinary } from "~/lib/cloudinary";
import { resolveExperienceGallerySlug } from "~/lib/experience-gallery-slug";

const uploadContextSchema = z.enum(["gallery", "files", "gym", "experience"]);

const signUploadSchema = z
  .object({
    context: uploadContextSchema,
    experienceSlug: z.string().min(1).optional(),
  })
  .refine(
    (value) => value.context !== "experience" || Boolean(value.experienceSlug),
    "Experience slug is required",
  );

const FOLDERS = {
  gallery: "portfolio/gallery",
  files: "portfolio/files",
  gym: "portfolio/gym",
} as const;

export async function POST(request: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authenticated) return auth.response;

  try {
    const parsed = signUploadSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message ?? "Invalid input",
        },
        { status: 400 },
      );
    }

    const cloudName =
      process.env.CLOUDINARY_CLOUD_NAME ||
      process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
      return NextResponse.json(
        { success: false, error: "Cloudinary is not configured" },
        { status: 503 },
      );
    }

    let folder: string = FOLDERS.gallery;
    if (parsed.data.context === "files") folder = FOLDERS.files;
    if (parsed.data.context === "gym") folder = FOLDERS.gym;
    if (parsed.data.context === "experience") {
      const slug = resolveExperienceGallerySlug(
        parsed.data.experienceSlug ?? "",
      );
      if (!slug) {
        return NextResponse.json(
          { success: false, error: "Unknown experience" },
          { status: 400 },
        );
      }
      folder = `portfolio/experience/${slug}`;
    }

    const timestamp = Math.round(Date.now() / 1000);
    const signature = cloudinary.utils.api_sign_request(
      { timestamp, folder },
      apiSecret,
    );

    return NextResponse.json({
      success: true,
      data: {
        cloudName,
        apiKey,
        timestamp,
        signature,
        folder,
      },
    });
  } catch (error) {
    console.error("Error signing upload:", error);
    return NextResponse.json(
      { success: false, error: "Failed to sign upload" },
      { status: 500 },
    );
  }
}
