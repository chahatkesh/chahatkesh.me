# Models agent instructions

Mongoose schemas for MongoDB. One file per model.

## Conventions

- Import the model from its file (`~/models/habit`), not from `index.ts`, unless you are already in gym code that uses the workout/exercise barrel.
- `src/models/index.ts` currently exports only `Workout` and `Exercise`.
- Several models call `mongoose.deleteModel` before redefinition so HMR picks up schema edits. Keep that pattern if you edit those files.
- Store gym workout dates with `toUtcDayStart`. Store habit and gym-photo days as `YYYY-MM-DD` strings.
- Habit documents are scoped by `owner`. Other collections are site-global.

## Changing a schema

1. Update the Mongoose schema and TypeScript types.
2. Update Zod validation if the API accepts the field.
3. Update web admin UI and types in `src/types/`.
4. Update `ios/Admin/Core/Models.swift` and the Swift screens.
5. Update [docs/DATA_FLOW.md](../../docs/DATA_FLOW.md), [docs/API.md](../../docs/API.md), and [docs/ADMIN_PLATFORM.md](../../docs/ADMIN_PLATFORM.md) when the stored shape or admin mapping changes.

Do not assume a new field is optional on iOS. Swift `Decodable` fails on missing required keys unless the property is optional.
