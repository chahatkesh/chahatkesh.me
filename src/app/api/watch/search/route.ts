import { type NextRequest, NextResponse } from "next/server";
import { requireAuth } from "~/lib/auth";
import {
  searchTmdbTitles,
  TmdbConfigError,
  TmdbRequestError,
} from "~/lib/tmdb";
import { watchSearchQuerySchema } from "~/lib/validations";

export async function GET(request: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authenticated) return auth.response;

  const parsed = watchSearchQuerySchema.safeParse(
    request.nextUrl.searchParams.get("q") ?? "",
  );

  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        error: parsed.error.issues[0]?.message ?? "Invalid search query",
      },
      { status: 400 },
    );
  }

  try {
    const results = await searchTmdbTitles(parsed.data);
    return NextResponse.json({ success: true, data: results });
  } catch (error) {
    if (error instanceof TmdbConfigError) {
      return NextResponse.json(
        { success: false, error: "TMDB API key is not configured" },
        { status: 503 },
      );
    }

    if (error instanceof TmdbRequestError) {
      return NextResponse.json(
        { success: false, error: "Failed to search TMDB" },
        { status: 502 },
      );
    }

    console.error("Error searching TMDB:", error);
    return NextResponse.json(
      { success: false, error: "Failed to search titles" },
      { status: 500 },
    );
  }
}
