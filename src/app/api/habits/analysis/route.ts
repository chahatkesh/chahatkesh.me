import { NextResponse } from "next/server";
import { requireAuth } from "~/lib/auth";
import { todayGymDate } from "~/lib/gym";
import { analysisStart, buildHabitAnalysis } from "~/lib/habit-analysis";
import { getHabitHistory } from "~/lib/habit-data";

const ANALYSIS_DAYS = 30;

export async function GET() {
  const auth = await requireAuth();
  if (!auth.authenticated) return auth.response;

  try {
    const today = todayGymDate();
    const history = await getHabitHistory(auth.session.userId, today);
    const earliest = analysisStart(history.habits, today, ANALYSIS_DAYS);
    const all = buildHabitAnalysis({
      ...history,
      from: history.from < earliest ? history.from : earliest,
    });

    return NextResponse.json({
      success: true,
      data: {
        ...all,
        days: all.days.slice(-ANALYSIS_DAYS),
        habits: all.habits.map((habit) => ({
          ...habit,
          marks: habit.marks.slice(-ANALYSIS_DAYS),
        })),
      },
    });
  } catch (error) {
    console.error("Error fetching habit analysis:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch habit analysis" },
      { status: 500 },
    );
  }
}
