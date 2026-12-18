/**
 * Barrel export for database models.
 *
 * Import from "~/models" instead of individual files:
 *   import { Admin, GalleryImage, Visitor } from "~/models";
 */

export { default as Admin } from "./admin";
export type { IAdmin } from "./admin";

export { default as GalleryImage } from "./gallery";
export type { IGalleryImage } from "./gallery";

export { Visitor } from "./visitor";
export type { IVisitor } from "./visitor";

export { default as ExperienceGalleryImage } from "./experience-gallery";
export type { IExperienceGalleryImage } from "./experience-gallery";

export { default as SharedFile } from "./shared-file";
export type { ISharedFile } from "./shared-file";

export { default as Diagram } from "./diagram";
export type { IDiagram } from "./diagram";

export { default as Gist } from "./gist";
export type { IGist } from "./gist";

export { default as Place } from "./place";
export type { IPlace } from "./place";

export { default as Workout } from "./workout";
export type { IWorkout, IWorkoutExercise, IWorkoutSet } from "./workout";

export { default as Exercise } from "./exercise";
export type { IExercise } from "./exercise";

export { default as GymProgressPhoto } from "./gym-progress-photo";
export type { IGymProgressPhoto } from "./gym-progress-photo";

export { default as WatchItem } from "./watch-item";
export type { IWatchItem, WatchMediaType } from "./watch-item";
