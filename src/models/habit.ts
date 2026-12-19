import mongoose from "mongoose";

// Calendar days are YYYY-MM-DD in the gym log's time zone. An absent day
// means unchecked, so a new day doesn't require a scheduled reset.
const habitSchema = new mongoose.Schema({
  owner: { type: String, required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  startedOn: { type: String, required: true },
  /** Inclusive last day. Null keeps the habit on the daily list. */
  endedOn: { type: String, default: null },
  /** Previous exclusive archive date, kept so older records still load. */
  archivedOn: { type: String, default: null },
  completedDays: { type: [String], default: [] },
  /** Gym completion is read from workout logs instead of daily ticks. */
  source: { type: String, enum: ["manual", "gym"], default: "manual" },
});

type Habit = mongoose.InferSchemaType<typeof habitSchema>;

// Next.js HMR keeps the first compiled model; drop it so schema changes apply.
if (mongoose.models.Habit) {
  mongoose.deleteModel("Habit");
}

const HabitModel = mongoose.model<Habit>("Habit", habitSchema);

export default HabitModel;
