import mongoose from "mongoose";

export const WATCH_MEDIA_TYPES = ["movie", "tv"] as const;
export type WatchMediaType = (typeof WATCH_MEDIA_TYPES)[number];

export interface IWatchItem extends mongoose.Document {
  tmdbId: number;
  mediaType: WatchMediaType;
  title: string;
  year: string;
  posterPath: string;
  overview: string;
  runtime: number;
  watchedMonth: string;
  watchedInTheatre: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const WatchItemSchema = new mongoose.Schema<IWatchItem>(
  {
    tmdbId: {
      type: Number,
      required: [true, "TMDB id is required"],
      min: 1,
    },
    mediaType: {
      type: String,
      required: [true, "Media type is required"],
      enum: WATCH_MEDIA_TYPES,
    },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: 200,
    },
    year: {
      type: String,
      trim: true,
      maxlength: 8,
      default: "",
    },
    posterPath: {
      type: String,
      trim: true,
      maxlength: 200,
      default: "",
    },
    overview: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },
    runtime: {
      type: Number,
      min: 0,
      default: 0,
    },
    watchedMonth: {
      type: String,
      required: [true, "Watched month is required"],
      trim: true,
      match: [/^\d{4}-(0[1-9]|1[0-2])$/, "Watched month must be YYYY-MM"],
    },
    watchedInTheatre: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

WatchItemSchema.index({ tmdbId: 1, mediaType: 1 }, { unique: true });
WatchItemSchema.index({ watchedMonth: -1, createdAt: -1 });

// Next.js HMR keeps the first compiled model; drop it so schema changes apply.
if (mongoose.models.WatchItem) {
  mongoose.deleteModel("WatchItem");
}

const WatchItem = mongoose.model<IWatchItem>("WatchItem", WatchItemSchema);

export default WatchItem;
