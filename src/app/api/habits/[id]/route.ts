import { type NextRequest, NextResponse } from "next/server";
import { requireAuth } from "~/lib/auth";
import { applyHabitChange, updateHabitSchema } from "~/lib/habit-mutations";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: Params) {
  const auth = await requireAuth();
  if (!auth.authenticated) return auth.response;

  try {
    const { id } = await params;
    const parsed = updateHabitSchema.safeParse(await request.json());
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
      type: "update",
      id,
      ...parsed.data,
    });
    if (message) {
      return NextResponse.json(
        { success: false, error: message },
        { status: 400 },
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating habit:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update habit" },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const auth = await requireAuth();
  if (!auth.authenticated) return auth.response;

  try {
    const { id } = await params;
    const message = await applyHabitChange(auth.session.userId, {
      type: "delete",
      id,
    });
    if (message) {
      return NextResponse.json(
        { success: false, error: message },
        { status: 400 },
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting habit:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete habit" },
      { status: 500 },
    );
  }
}
