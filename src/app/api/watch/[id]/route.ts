import { type NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import dbConnect from "~/lib/mongodb";
import WatchItem from "~/models/watch-item";
import { requireAuth } from "~/lib/auth";
import { revalidateWatchCache } from "~/lib/revalidate";
import { updateWatchItemSchema } from "~/lib/validations";
import { serializeWatchItem } from "~/lib/watch";

type Params = {
  params: Promise<{
    id: string;
  }>;
};

function isValidObjectId(id: string): boolean {
  return mongoose.Types.ObjectId.isValid(id);
}

export async function PATCH(request: NextRequest, { params }: Params) {
  const auth = await requireAuth();
  if (!auth.authenticated) return auth.response;

  try {
    await dbConnect();
    const { id } = await params;

    if (!isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, error: "Title not found" },
        { status: 404 },
      );
    }

    const body = (await request.json()) as Record<string, unknown>;
    const parsed = updateWatchItemSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message ?? "Invalid input",
        },
        { status: 400 },
      );
    }

    const updated = await WatchItem.findByIdAndUpdate(
      id,
      {
        watchedMonth: parsed.data.watchedMonth,
        watchedInTheatre: parsed.data.watchedInTheatre,
      },
      { new: true, runValidators: true },
    );

    if (!updated) {
      return NextResponse.json(
        { success: false, error: "Title not found" },
        { status: 404 },
      );
    }

    revalidateWatchCache();

    return NextResponse.json({
      success: true,
      data: serializeWatchItem(updated),
    });
  } catch (error) {
    console.error("Error updating watch item:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update title" },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const auth = await requireAuth();
  if (!auth.authenticated) return auth.response;

  try {
    await dbConnect();
    const { id } = await params;

    if (!isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, error: "Title not found" },
        { status: 404 },
      );
    }

    const removed = await WatchItem.findByIdAndDelete(id);

    if (!removed) {
      return NextResponse.json(
        { success: false, error: "Title not found" },
        { status: 404 },
      );
    }

    revalidateWatchCache();

    return NextResponse.json({
      success: true,
      message: "Title deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting watch item:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete title" },
      { status: 500 },
    );
  }
}
