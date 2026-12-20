import { type NextRequest, NextResponse } from "next/server";
import { requireAuth } from "~/lib/auth";
import { getHabitsAdminPayload } from "~/lib/habit-data";
import { applyHabitChange, createHabitSchema } from "~/lib/habit-mutations";

export async function GET() {
  const auth = await requireAuth();
  if (!auth.authenticated) return auth.response;

  try {
    const data = await getHabitsAdminPayload(auth.session.userId);
    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("Error fetching habits:", error);
    const unavailable =
      error instanceof Error && error.message === "Database unavailable";
    return NextResponse.json(
      {
        success: false,
        error: unavailable
          ? "Database unavailable. Please try again."
          : "Failed to fetch habits",
      },
      { status: unavailable ? 503 : 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authenticated) return auth.response;

  try {
    const parsed = createHabitSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message ?? "Invalid input",
        },
        { status: 400 },
      );
    }

    const message = await applyHabitChange(auth.session.userId, {
      type: "add",
      ...parsed.data,
    });
    if (message) {
      return NextResponse.json(
        { success: false, error: message },
        { status: 400 },
      );
    }

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error("Error creating habit:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create habit" },
      { status: 500 },
    );
  }
}
