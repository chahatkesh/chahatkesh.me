import { type NextRequest, NextResponse } from "next/server";
import { requireAuth } from "~/lib/auth";
import { todayGymDate } from "~/lib/gym";
import { buildHabitAnalysis } from "~/lib/habit-analysis";
import { getHabitHistory, ensureGymHabit } from "~/lib/habit-data";
import { applyHabitChange, createHabitSchema } from "~/lib/habit-mutations";
import { habitEndedOn, isGymHabit } from "~/lib/habits";
import dbConnect from "~/lib/mongodb";
import Habit from "~/models/habit";

export async function GET() {
  const auth = await requireAuth();
  if (!auth.authenticated) return auth.response;

  try {
    const today = todayGymDate();
    const history = await getHabitHistory(auth.session.userId, today, 7);
    const week = buildHabitAnalysis(history);

    if (!(await dbConnect())) {
      return NextResponse.json(
        { success: false, error: "Database unavailable. Please try again." },
        { status: 503 },
      );
    }
    await ensureGymHabit(auth.session.userId);

    const records = await Habit.find({ owner: auth.session.userId })
      .sort({ startedOn: -1, _id: 1 })
      .lean();

    return NextResponse.json({
      success: true,
      data: {
        today,
        week,
        habits: records.map((habit) => ({
          id: habit._id.toString(),
          name: habit.name,
          startedOn: habit.startedOn,
          endedOn: habitEndedOn(habit),
          locked: isGymHabit(habit),
        })),
      },
    });
  } catch (error) {
    console.error("Error fetching habits:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch habits" },
      { status: 500 },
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
