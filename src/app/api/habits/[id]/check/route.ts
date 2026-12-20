import { type NextRequest, NextResponse } from "next/server";
import { requireAuth } from "~/lib/auth";
import { applyHabitChange, checkHabitSchema } from "~/lib/habit-mutations";

type Params = { params: Promise<{ id: string }> };

export async function POST(request: NextRequest, { params }: Params) {
  const auth = await requireAuth();
  if (!auth.authenticated) return auth.response;

  try {
    const { id } = await params;
    const parsed = checkHabitSchema.safeParse(await request.json());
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
      type: "check",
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
    console.error("Error checking habit:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update habit" },
      { status: 500 },
    );
  }
}
