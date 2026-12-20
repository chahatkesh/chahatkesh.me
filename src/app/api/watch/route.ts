import { type NextRequest, NextResponse } from "next/server";
import dbConnect from "~/lib/mongodb";
import WatchItem from "~/models/watch-item";
import { requireAuth } from "~/lib/auth";
import { publicListCacheControl, revalidateWatchCache } from "~/lib/revalidate";
import { createWatchItemSchema } from "~/lib/validations";
import { getTmdbTitle, TmdbConfigError, TmdbRequestError } from "~/lib/tmdb";
import { currentWatchMonth, serializeWatchItem } from "~/lib/watch";

export const revalidate = 120;

export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const items = await WatchItem.find({})
      .sort({ watchedMonth: -1, createdAt: -1 })
      .lean();

    return NextResponse.json(
      {
        success: true,
        data: items.map((item) => serializeWatchItem(item)),
      },
      {
        headers: {
          "Cache-Control": publicListCacheControl(
            request,
            "public, s-maxage=120, stale-while-revalidate=600",
          ),
        },
      },
    );
  } catch (error) {
    console.error("Error fetching watch list:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch watch list" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authenticated) return auth.response;

  try {
    await dbConnect();

    const body = (await request.json()) as Record<string, unknown>;
    const parsed = createWatchItemSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message ?? "Invalid input",
        },
        { status: 400 },
      );
    }

    const existing = await WatchItem.findOne({
      tmdbId: parsed.data.tmdbId,
      mediaType: parsed.data.mediaType,
    }).lean();

    if (existing) {
      return NextResponse.json(
        { success: false, error: "This title is already on your watch list" },
        { status: 409 },
      );
    }

    const snapshot = await getTmdbTitle(
      parsed.data.mediaType,
      parsed.data.tmdbId,
    );

    const created = await WatchItem.create({
      ...snapshot,
      watchedMonth: parsed.data.watchedMonth ?? currentWatchMonth(),
      watchedInTheatre: parsed.data.watchedInTheatre ?? false,
    });

    revalidateWatchCache();

    return NextResponse.json(
      {
        success: true,
        data: serializeWatchItem(created),
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof TmdbConfigError) {
      return NextResponse.json(
        { success: false, error: "TMDB API key is not configured" },
        { status: 503 },
      );
    }

    if (error instanceof TmdbRequestError) {
      return NextResponse.json(
        {
          success: false,
          error:
            error.status === 404
              ? "Title not found on TMDB"
              : "Failed to fetch title details from TMDB",
        },
        { status: error.status === 404 ? 404 : 502 },
      );
    }

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return NextResponse.json(
        { success: false, error: "This title is already on your watch list" },
        { status: 409 },
      );
    }

    console.error("Error creating watch item:", error);
    return NextResponse.json(
      { success: false, error: "Failed to add title" },
      { status: 500 },
    );
  }
}
