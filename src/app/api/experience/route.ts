import { NextResponse } from "next/server";
import { requireAuth } from "~/lib/auth";
import { experiences } from "~/data/experience";

export async function GET() {
  const auth = await requireAuth();
  if (!auth.authenticated) return auth.response;

  return NextResponse.json({
    success: true,
    data: experiences.map((item) => ({
      slug: item.slug,
      employer: item.employer,
      role: item.role,
      type: item.type,
      startDate: item.start_date,
      endDate: item.end_date,
      companyId: item.companyId ?? null,
      gallerySlug: item.companyId ?? item.slug,
    })),
  });
}
