"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { z } from "zod";
import { getSession } from "~/lib/auth";
import {
  applyHabitChange,
  type habitChangeSchema,
} from "~/lib/habit-mutations";

function refreshHabits() {
  revalidatePath("/admin/habits");
  revalidatePath("/admin/habits/list");
  revalidatePath("/admin/habits/analysis");
}

export async function changeHabit(input: z.infer<typeof habitChangeSchema>) {
  const session = await getSession({ refresh: true });
  if (!session) redirect("/admin?reason=expired&from=/admin/habits");

  const message = await applyHabitChange(session.userId, input);
  if (message) return message;

  refreshHabits();
  return null;
}
