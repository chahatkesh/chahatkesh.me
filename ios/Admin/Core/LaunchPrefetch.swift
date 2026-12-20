import Foundation

@MainActor
final class LaunchPrefetch {
    static let shared = LaunchPrefetch()

    private(set) var habitsPayload: HabitsPayload?
    private(set) var habitsAnalysis: HabitAnalysis?
    private(set) var gymWorkouts: [WorkoutSession]?
    private(set) var gymCatalog: [GymExercise]?
    private(set) var gymHistory: [ExerciseHistoryEntry]?

    private var habitsTask: Task<Void, Never>?
    private var gymTask: Task<Void, Never>?
    private var started = false

    func hydrateFromDisk() {
        if habitsPayload == nil {
            habitsPayload = SnapshotStore.load(HabitsPayload.self, key: SnapshotKey.habitsPayload)
        }
        if habitsAnalysis == nil {
            habitsAnalysis = SnapshotStore.load(HabitAnalysis.self, key: SnapshotKey.habitsAnalysis)
        }
        if gymWorkouts == nil {
            gymWorkouts = SnapshotStore.load([WorkoutSession].self, key: SnapshotKey.gymWorkouts)
        }
        if gymCatalog == nil {
            gymCatalog = SnapshotStore.load([GymExercise].self, key: SnapshotKey.gymCatalog)
        }
        if gymHistory == nil {
            gymHistory = SnapshotStore.load([ExerciseHistoryEntry].self, key: SnapshotKey.gymHistory)
        }
    }

    func start(api: APIClient) {
        hydrateFromDisk()
        guard api.token != nil else { return }
        if started { return }
        started = true
        habitsTask = Task { await self.refreshHabits(api: api) }
        gymTask = Task { await self.refreshGym(api: api) }
    }

    func waitForHabits() async {
        await habitsTask?.value
    }

    func waitForGym() async {
        await gymTask?.value
    }

    func reset() {
        habitsTask?.cancel()
        gymTask?.cancel()
        habitsTask = nil
        gymTask = nil
        started = false
        habitsPayload = nil
        habitsAnalysis = nil
        gymWorkouts = nil
        gymCatalog = nil
        gymHistory = nil
    }

    private func refreshHabits(api: APIClient) async {
        do {
            let payload: HabitsPayload = try await api.get("/api/habits")
            habitsPayload = payload
            habitsAnalysis = payload.analysis
            SnapshotStore.save(payload, key: SnapshotKey.habitsPayload)
            SnapshotStore.save(payload.analysis, key: SnapshotKey.habitsAnalysis)
        } catch {
            // HabitsView still performs its own refresh after unlock.
        }
    }

    private func refreshGym(api: APIClient) async {
        do {
            async let workoutsRequest: [WorkoutSession] = api.get("/api/gym")
            async let catalogRequest: [GymExercise] = api.get("/api/gym/exercises")
            async let historyRequest: [ExerciseHistoryEntry] = api.get("/api/gym/exercise-history")
            let workouts = try await workoutsRequest
            let catalog = try await catalogRequest
            let history = try await historyRequest
            gymWorkouts = workouts
            gymCatalog = catalog
            gymHistory = history
            SnapshotStore.save(workouts, key: SnapshotKey.gymWorkouts)
            SnapshotStore.save(catalog, key: SnapshotKey.gymCatalog)
            SnapshotStore.save(history, key: SnapshotKey.gymHistory)
        } catch {
            // GymLogView still performs its own refresh on first visit.
        }
    }
}
