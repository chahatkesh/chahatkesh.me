import SwiftUI

private enum GymLogConfirm: Identifiable {
    case rest
    case navigate(String)
    case deselect(String)
    case delete(WorkoutSession)

    var id: String {
        switch self {
        case .rest: return "rest"
        case .navigate(let date): return "navigate-\(date)"
        case .deselect(let group): return "deselect-\(group)"
        case .delete(let session): return "delete-\(session._id)"
        }
    }
}

private struct GymDraftSnapshot: Equatable {
    var duration: Int
    var groups: Set<String>
    var exercises: [WorkoutExercise]
}

struct GymLogView: View {
    @EnvironmentObject private var session: SessionStore
    @State private var workouts: [WorkoutSession] = []
    @State private var catalog: [GymExercise] = []
    @State private var history: [ExerciseHistoryEntry] = []
    @State private var selectedDate = AdminDates.today()
    @State private var duration = 60
    @State private var groups: Set<String> = []
    @State private var exercises: [WorkoutExercise] = []
    @State private var baseline = GymDraftSnapshot(duration: 60, groups: [], exercises: [])
    @State private var formOpen = true
    @State private var isLoading = true
    @State private var error = ""
    @State private var refreshError = ""
    @State private var message = ""
    @State private var showAllSessions = false
    @State private var showPicker = false
    @State private var pending: GymLogConfirm?
    @State private var isSaving = false
    @State private var didHydrate = false
    @State private var didNetworkLoad = false

    private var today: String { AdminDates.today() }
    private var current: WorkoutSession? { workouts.first { $0.date == selectedDate } }
    private var isToday: Bool { selectedDate == today }
    private var canCreate: Bool { isToday || current != nil }
    private var isEditingSession: Bool { current != nil && current?.isRestDay != true }
    private var hasChanges: Bool {
        baseline != GymDraftSnapshot(duration: duration, groups: groups, exercises: exercises)
    }
    private var canSave: Bool {
        !isSaving && canCreate && duration >= 1 && !groups.isEmpty && !exercises.isEmpty && (!isEditingSession || hasChanges)
    }
    private var historyByName: [String: ExerciseHistoryEntry] {
        Dictionary(uniqueKeysWithValues: history.map { ($0.name, $0) })
    }

    var body: some View {
        AdminLoadGate(
            isLoading: isLoading,
            hasContent: !workouts.isEmpty || didHydrate,
            error: error,
            retry: { Task { await load() } }
        ) {
            GymLogSkeleton()
        } content: {
            List {
                if !refreshError.isEmpty {
                    Text(refreshError).foregroundStyle(AdminTheme.text)
                }
                if !isToday {
                    pastSessionBanner
                }
                if !message.isEmpty {
                    Text(message).foregroundStyle(AdminTheme.text)
                }
                if !error.isEmpty && !isLoading {
                    Text(error).foregroundStyle(.red)
                }

                if !formOpen, let current {
                    summarySection(current)
                } else if canCreate {
                    editorSections
                }

                recentSessions
            }
            .scrollDismissesKeyboard(.interactively)
            .scrollContentBackground(.hidden)
            .adminScreenBackground()
            .safeAreaInset(edge: .bottom) {
                if formOpen && canCreate {
                    saveBar
                }
            }
            .toolbar {
                if formOpen && canCreate {
                    ToolbarItem(placement: .primaryAction) {
                        Button("Search", systemImage: "magnifyingglass") {
                            showPicker = true
                        }
                        .disabled(isSaving)
                        .accessibilityLabel("Search exercises")
                    }
                }
            }
        }
        .refreshable { await load() }
        .task {
            hydrateFromCache()
            await load()
        }
        .sheet(isPresented: $showPicker) {
            GymExercisePicker(
                catalog: catalog,
                selectedGroups: groups,
                addedIDs: Set(exercises.compactMap(\.exerciseId)),
                historyByName: historyByName,
                lastLabel: lastPerformedLabel,
                onAdd: addExercise
            )
        }
        .confirmationDialog(confirmTitle, isPresented: Binding(
            get: { pending != nil },
            set: { if !$0 { pending = nil } }
        ), titleVisibility: .visible) {
            Button(confirmAction, role: .destructive) {
                let action = pending
                pending = nil
                Task { await handleConfirm(action) }
            }
            Button("Cancel", role: .cancel) { pending = nil }
        } message: {
            Text(confirmMessage)
        }
    }

    private var pastSessionBanner: some View {
        Section {
            HStack(spacing: 12) {
                AdminIconBadge(systemImage: "calendar", size: 36)
                VStack(alignment: .leading, spacing: 2) {
                    Text("Editing \(AdminDates.displayDay(selectedDate))")
                        .font(.subheadline.weight(.semibold))
                    Text("New sessions can only be logged today.")
                        .font(.caption)
                        .foregroundStyle(AdminTheme.text)
                }
                Spacer()
                Button("Today") { requestDate(today) }
                    .font(.subheadline.weight(.semibold))
                    .disabled(isSaving)
            }
        }
    }

    @ViewBuilder
    private var editorSections: some View {
        Section("Muscle groups") {
            LazyVGrid(columns: [GridItem(.adaptive(minimum: 92), spacing: 8)], spacing: 8) {
                ForEach(MuscleGroup.allCases) { group in
                    let selected = groups.contains(group.rawValue)
                    Button {
                        toggleGroup(group.rawValue)
                    } label: {
                        HStack(spacing: 6) {
                            Circle()
                                .fill(selected ? Color.white : group.tint)
                                .frame(width: 7, height: 7)
                                .opacity(selected ? 1 : 0.7)
                            Text(group.label)
                                .font(.subheadline.weight(.medium))
                                .lineLimit(1)
                        }
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 8)
                        .foregroundStyle(AdminTheme.text)
                        .background(
                            selected ? group.tint : group.tint.opacity(0.12),
                            in: RoundedRectangle(cornerRadius: 12, style: .continuous)
                        )
                    }
                    .buttonStyle(.plain)
                    .disabled(isSaving)
                }
            }
            .padding(.vertical, 4)
        }

        ForEach(MuscleGroup.allCases.filter { groups.contains($0.rawValue) }) { group in
            let groupCatalog = sortedCatalog(for: group)
            let groupExercises = exercises.filter { $0.group == group.rawValue }
            Section {
                ForEach(groupExercises) { exercise in
                    if let index = exercises.firstIndex(where: { $0.id == exercise.id }) {
                        exerciseEditor(
                            $exercises[index],
                            canMoveUp: groupExercises.first?.id != exercise.id,
                            canMoveDown: groupExercises.last?.id != exercise.id
                        )
                    }
                }

                if groupCatalog.isEmpty {
                    Text("No exercises in this group yet. Add them in Exercises.")
                        .foregroundStyle(AdminTheme.text)
                } else {
                    FlowExerciseChips(
                        items: groupCatalog,
                        addedIDs: Set(exercises.compactMap(\.exerciseId)),
                        addedNames: Set(groupExercises.map(\.name)),
                        lastLabel: { lastPerformedLabel(historyByName[$0.name]) },
                        disabled: isSaving,
                        onAdd: addExercise
                    )
                }
            } header: {
                HStack(spacing: 6) {
                    Circle().fill(group.tint).frame(width: 7, height: 7)
                    Text(group.label)
                    if !groupExercises.isEmpty {
                        Text("\(groupExercises.count)")
                            .foregroundStyle(AdminTheme.text)
                    }
                }
            }
        }

        Section("Duration") {
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 8) {
                    ForEach(gymDurationPresets, id: \.self) { preset in
                        Button("\(preset)m") {
                            duration = preset
                            AdminHaptics.light()
                        }
                        .buttonStyle(.plain)
                        .font(.subheadline.weight(.medium))
                        .padding(.horizontal, 10)
                        .padding(.vertical, 7)
                        .foregroundStyle(AdminTheme.text)
                        .background(
                            duration == preset ? Color.accentColor : Color.accentColor.opacity(0.12),
                            in: Capsule()
                        )
                        .disabled(isSaving)
                    }
                }
            }
            Stepper("\(duration) min", value: $duration, in: 1...1440)
                .disabled(isSaving)
        }
    }

    private var saveBar: some View {
        HStack(spacing: 12) {
            Button("Rest day") { requestRestDay() }
                .foregroundStyle(AdminTheme.text)
                .disabled(isSaving || !canCreate)

            Spacer()

            if current != nil {
                Button("Cancel") {
                    duration = baseline.duration
                    groups = baseline.groups
                    exercises = baseline.exercises
                    formOpen = false
                    error = ""
                }
                .disabled(isSaving)
            }

            Button(isSaving ? "Saving…" : (isEditingSession ? "Update" : "Log session")) {
                Task { await save() }
            }
            .adminGlassButton(prominent: true)
            .disabled(!canSave)
        }
        .adminFloatingBar()
    }

    @ViewBuilder
    private func summarySection(_ workout: WorkoutSession) -> some View {
        Section {
            if workout.isRestDay == true {
                VStack(alignment: .leading, spacing: 10) {
                    HStack {
                        Text("Rest day logged")
                        Spacer()
                        Button("Log workout") {
                            startWorkoutFromRest()
                        }
                    }
                    Button("Delete", role: .destructive) { pending = .delete(workout) }
                }
            } else {
                VStack(alignment: .leading, spacing: 8) {
                    HStack(spacing: 6) {
                        ForEach(workout.groups, id: \.self) { raw in
                            if let group = MuscleGroup(rawValue: raw) {
                                Text(group.label)
                                    .font(.caption.weight(.medium))
                                    .padding(.horizontal, 8)
                                    .padding(.vertical, 4)
                                    .foregroundStyle(.white)
                                    .background(group.tint, in: Capsule())
                            }
                        }
                    }
                    Text(sessionSubtitle(workout))
                        .font(.subheadline)
                        .foregroundStyle(AdminTheme.text)
                    ForEach(workout.exercises) { exercise in
                        HStack {
                            Text(exercise.name)
                            Spacer()
                            Text(exerciseSummary(exercise))
                                .font(.caption)
                                .foregroundStyle(AdminTheme.text)
                        }
                    }
                    HStack {
                        Button("Edit") { formOpen = true }
                        Spacer()
                        Button("Delete", role: .destructive) { pending = .delete(workout) }
                    }
                }
            }
        }
    }

    @ViewBuilder
    private var recentSessions: some View {
        Section("Recent sessions") {
            if workouts.isEmpty {
                Text("No sessions logged yet.")
                    .foregroundStyle(AdminTheme.text)
            } else {
                let visible = showAllSessions ? workouts : Array(workouts.prefix(gymRecentSessionLimit))
                ForEach(visible) { workout in
                    Button {
                        requestDate(workout.date)
                    } label: {
                        HStack(spacing: 12) {
                            AdminIconBadge(
                                systemImage: workout.isRestDay == true ? "moon.fill" : "dumbbell.fill",
                                tint: Color.accentColor,
                                size: 34
                            )
                            VStack(alignment: .leading, spacing: 4) {
                                Text(workout.date == today ? "Today" : AdminDates.displayDay(workout.date))
                                    .foregroundStyle(AdminTheme.text)
                                Text(sessionSubtitle(workout))
                                    .font(.caption)
                                    .foregroundStyle(AdminTheme.text)
                            }
                        }
                    }
                    .swipeActions {
                        Button("Edit") { requestEdit(workout.date) }
                        Button("Delete", role: .destructive) { pending = .delete(workout) }
                    }
                }
                if workouts.count > gymRecentSessionLimit {
                    Button(showAllSessions ? "Show less" : "Show \(workouts.count - gymRecentSessionLimit) older sessions") {
                        showAllSessions.toggle()
                    }
                    .font(.subheadline.weight(.semibold))
                }
            }
        }
    }

    @ViewBuilder
    private func exerciseEditor(_ exercise: Binding<WorkoutExercise>, canMoveUp: Bool, canMoveDown: Bool) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack(alignment: .top) {
                VStack(alignment: .leading, spacing: 4) {
                    Text(exercise.wrappedValue.name).font(.headline)
                    if let last = lastPerformedLabel(historyByName[exercise.wrappedValue.name]) {
                        Button("Last: \(last)") { applyLast(to: exercise) }
                            .font(.caption)
                            .foregroundStyle(AdminTheme.text)
                    }
                }
                Spacer()
                Button { moveExercise(exercise.wrappedValue.id, direction: -1) } label: {
                    Image(systemName: "chevron.up")
                }
                .disabled(!canMoveUp || isSaving)
                Button { moveExercise(exercise.wrappedValue.id, direction: 1) } label: {
                    Image(systemName: "chevron.down")
                }
                .disabled(!canMoveDown || isSaving)
                Button("Remove", role: .destructive) {
                    exercises.removeAll { $0.id == exercise.wrappedValue.id }
                }
                .font(.caption)
            }

            if exercise.wrappedValue.group == "cardio" {
                Picker("Type", selection: Binding(
                    get: { exercise.wrappedValue.cardioType ?? "run" },
                    set: { exercise.wrappedValue.cardioType = $0 }
                )) {
                    ForEach(CardioType.allCases) { type in
                        Text(type.label).tag(type.rawValue)
                    }
                }
                TextField("Distance km", value: exercise.distanceKm, format: .number)
                    .keyboardType(.decimalPad)
                TextField("Minutes", value: exercise.durationMin, format: .number)
                    .keyboardType(.decimalPad)
            } else {
                let perSet = !(exercise.wrappedValue.setDetails ?? []).isEmpty
                Toggle("Log each set", isOn: Binding(
                    get: { perSet },
                    set: { on in
                        if on { seedSetDetails(exercise) }
                        else { exercise.wrappedValue.setDetails = nil }
                    }
                ))
                if perSet, let details = exercise.wrappedValue.setDetails {
                    ForEach(details.indices, id: \.self) { index in
                        HStack {
                            Text("Set \(index + 1)")
                                .font(.caption)
                                .foregroundStyle(AdminTheme.text)
                                .frame(width: 44, alignment: .leading)
                            TextField("Reps", value: setBinding(exercise, index: index, keyPath: \.reps), format: .number)
                                .keyboardType(.decimalPad)
                            TextField("kg", value: setBinding(exercise, index: index, keyPath: \.weight), format: .number)
                                .keyboardType(.decimalPad)
                            Button {
                                removeSet(exercise, at: index)
                            } label: {
                                Image(systemName: "minus.circle")
                            }
                            .disabled(details.count <= 1)
                            .foregroundStyle(AdminTheme.text)
                        }
                    }
                    if details.count < gymMaxSets {
                        Button("Add set") { addSet(exercise) }
                            .font(.caption)
                    } else {
                        Text("Max \(gymMaxSets) sets per exercise.")
                            .font(.caption)
                            .foregroundStyle(AdminTheme.text)
                    }
                } else {
                    HStack {
                        labeledField("Sets", value: exercise.sets)
                        labeledField("Reps", value: exercise.reps)
                        labeledField("kg", value: exercise.weight)
                    }
                }
            }
        }
        .padding(.vertical, 4)
        .disabled(isSaving)
    }

    private func labeledField(_ title: String, value: Binding<Double?>) -> some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(title)
                .font(.caption)
                .foregroundStyle(AdminTheme.text)
            TextField(title, value: value, format: .number)
                .keyboardType(.decimalPad)
                .textFieldStyle(.roundedBorder)
        }
    }

    private var confirmTitle: String {
        switch pending {
        case .rest: return "Log rest day?"
        case .navigate: return "Discard unsaved changes?"
        case .deselect(let group): return "Remove \(MuscleGroup(rawValue: group)?.label ?? group)?"
        case .delete(let workout): return workout.isRestDay == true ? "Delete rest day?" : "Delete session?"
        case nil: return ""
        }
    }

    private var confirmAction: String {
        switch pending {
        case .rest: return "Log rest day"
        case .navigate: return "Discard"
        case .deselect: return "Remove group"
        case .delete: return "Delete"
        case nil: return "OK"
        }
    }

    private var confirmMessage: String {
        switch pending {
        case .rest:
            if current?.isRestDay == true { return "This keeps the rest day for this date." }
            if current != nil { return "This replaces the logged workout for this date with a rest day." }
            return "This discards the current draft and logs a rest day instead."
        case .navigate:
            return "You have unsaved edits for \(isToday ? "today" : AdminDates.displayDay(selectedDate)). Opening another session will lose them."
        case .deselect(let group):
            let count = exercises.filter { $0.group == group }.count
            return "This also removes \(count) exercise\(count == 1 ? "" : "s") from that group."
        case .delete(let workout):
            return "This removes the log from \(AdminDates.displayDay(workout.date))."
        case nil:
            return ""
        }
    }

    private func requestDate(_ next: String) {
        guard !next.isEmpty, next != selectedDate, next <= today else { return }
        if next != today && workouts.first(where: { $0.date == next }) == nil { return }
        if formOpen && hasChanges {
            pending = .navigate(next)
            return
        }
        selectedDate = next
        applyCurrent(resetForm: true)
    }

    private func requestEdit(_ date: String) {
        if date != selectedDate {
            if formOpen && hasChanges {
                pending = .navigate(date)
                return
            }
            selectedDate = date
            applyCurrent(resetForm: true)
        }
        formOpen = true
    }

    private func toggleGroup(_ raw: String) {
        if groups.contains(raw) {
            if exercises.contains(where: { $0.group == raw }) {
                pending = .deselect(raw)
                return
            }
            groups.remove(raw)
        } else {
            groups.insert(raw)
        }
        AdminHaptics.light()
    }

    private func requestRestDay() {
        guard canCreate, !isSaving else { return }
        let replacingWorkout = current != nil && current?.isRestDay != true
        if replacingWorkout || !groups.isEmpty || !exercises.isEmpty {
            pending = .rest
            return
        }
        Task { await saveRestDay() }
    }

    private func startWorkoutFromRest() {
        duration = latestDuration()
        groups = []
        exercises = []
        formOpen = true
        captureBaseline()
    }

    private func handleConfirm(_ action: GymLogConfirm?) async {
        guard let action else { return }
        switch action {
        case .rest:
            await saveRestDay()
        case .navigate(let date):
            selectedDate = date
            applyCurrent(resetForm: true)
        case .deselect(let group):
            groups.remove(group)
            exercises.removeAll { $0.group == group }
        case .delete(let workout):
            await deleteSession(workout)
        }
    }

    private func hydrateFromCache() {
        LaunchPrefetch.shared.hydrateFromDisk()
        if workouts.isEmpty {
            workouts = LaunchPrefetch.shared.gymWorkouts
                ?? SnapshotStore.load([WorkoutSession].self, key: SnapshotKey.gymWorkouts)
                ?? []
        }
        if catalog.isEmpty {
            catalog = LaunchPrefetch.shared.gymCatalog
                ?? SnapshotStore.load([GymExercise].self, key: SnapshotKey.gymCatalog)
                ?? []
        }
        if history.isEmpty {
            history = LaunchPrefetch.shared.gymHistory
                ?? SnapshotStore.load([ExerciseHistoryEntry].self, key: SnapshotKey.gymHistory)
                ?? []
        }
        if !workouts.isEmpty || !catalog.isEmpty {
            isLoading = false
            if !didHydrate {
                applyCurrent(resetForm: true)
                didHydrate = true
            }
        }
    }

    private func persistGymCache() {
        SnapshotStore.save(workouts, key: SnapshotKey.gymWorkouts)
        SnapshotStore.save(catalog, key: SnapshotKey.gymCatalog)
        SnapshotStore.save(history, key: SnapshotKey.gymHistory)
    }

    private func load() async {
        hydrateFromCache()
        isLoading = workouts.isEmpty && catalog.isEmpty
        error = ""
        refreshError = ""
        do {
            if !didNetworkLoad {
                await LaunchPrefetch.shared.waitForGym()
                if let cachedWorkouts = LaunchPrefetch.shared.gymWorkouts,
                   LaunchPrefetch.shared.gymCatalog != nil,
                   LaunchPrefetch.shared.gymHistory != nil {
                    workouts = cachedWorkouts
                    catalog = LaunchPrefetch.shared.gymCatalog ?? catalog
                    history = LaunchPrefetch.shared.gymHistory ?? history
                    persistGymCache()
                    if !didHydrate || !formOpen {
                        applyCurrent(resetForm: true)
                        didHydrate = true
                    }
                    didNetworkLoad = true
                    isLoading = false
                    return
                }
            }

            async let workoutsRequest: [WorkoutSession] = session.api.get("/api/gym")
            async let catalogRequest: [GymExercise] = session.api.get("/api/gym/exercises")
            async let historyRequest: [ExerciseHistoryEntry] = session.api.get("/api/gym/exercise-history")
            workouts = try await workoutsRequest
            catalog = try await catalogRequest
            history = try await historyRequest
            persistGymCache()
            didNetworkLoad = true
            if !didHydrate || !formOpen {
                applyCurrent(resetForm: true)
                didHydrate = true
            }
        } catch APIError.unauthorized {
            session.handleUnauthorized()
        } catch {
            if workouts.isEmpty && catalog.isEmpty {
                self.error = error.localizedDescription
            } else {
                refreshError = error.localizedDescription
            }
        }
        isLoading = false
    }

    private func applyCurrent(resetForm: Bool) {
        message = ""
        if let current, current.isRestDay != true {
            duration = Int(current.durationMin ?? 60)
            groups = Set(current.groups)
            exercises = current.exercises
        } else {
            duration = latestDuration()
            groups = []
            exercises = []
        }
        captureBaseline()
        if resetForm {
            formOpen = current == nil && selectedDate == today
        }
    }

    private func captureBaseline() {
        baseline = GymDraftSnapshot(duration: duration, groups: groups, exercises: exercises)
    }

    private func sortedCatalog(for group: MuscleGroup) -> [GymExercise] {
        catalog
            .filter { $0.group == group.rawValue }
            .sorted {
                if $0.usageCount != $1.usageCount { return $0.usageCount > $1.usageCount }
                if $0.sortOrder != $1.sortOrder { return $0.sortOrder < $1.sortOrder }
                return $0.name < $1.name
            }
    }

    private func latestDuration() -> Int {
        if let recent = workouts.first(where: { $0.isRestDay != true && ($0.durationMin ?? 0) > 0 }) {
            return Int(recent.durationMin ?? 60)
        }
        return 60
    }

    private func addExercise(_ item: GymExercise) {
        guard !exercises.contains(where: { $0.exerciseId == item._id || ($0.group == item.group && $0.name == item.name) }) else { return }
        let last = historyByName[item.name]
        var next = WorkoutExercise(
            exerciseId: item._id,
            group: item.group,
            name: item.name,
            sets: last?.sets ?? 3,
            reps: last?.reps ?? 10,
            weight: last?.weight ?? 0,
            setDetails: last?.setDetails,
            cardioType: last?.cardioType ?? (item.group == "cardio" ? "run" : nil),
            distanceKm: last?.distanceKm,
            durationMin: last?.durationMin
        )
        if let details = last?.setDetails, !details.isEmpty {
            next.sets = Double(details.count)
            if next.reps == nil { next.reps = details[0].reps }
            if next.weight == nil { next.weight = details[0].weight }
        }
        exercises.append(next)
        groups.insert(item.group)
        AdminHaptics.light()
    }

    private func applyLast(to exercise: Binding<WorkoutExercise>) {
        guard let last = historyByName[exercise.wrappedValue.name] else { return }
        if exercise.wrappedValue.group == "cardio" {
            exercise.wrappedValue.cardioType = last.cardioType ?? exercise.wrappedValue.cardioType
            exercise.wrappedValue.distanceKm = last.distanceKm ?? exercise.wrappedValue.distanceKm
            exercise.wrappedValue.durationMin = last.durationMin ?? exercise.wrappedValue.durationMin
            return
        }
        exercise.wrappedValue.sets = last.sets ?? exercise.wrappedValue.sets
        exercise.wrappedValue.reps = last.reps ?? exercise.wrappedValue.reps
        exercise.wrappedValue.weight = last.weight ?? exercise.wrappedValue.weight
        exercise.wrappedValue.setDetails = last.setDetails
        if let details = last.setDetails, !details.isEmpty {
            exercise.wrappedValue.sets = Double(details.count)
        }
    }

    private func seedSetDetails(_ exercise: Binding<WorkoutExercise>) {
        let count = min(max(Int(exercise.wrappedValue.sets ?? 3), 1), gymMaxSets)
        let reps = exercise.wrappedValue.reps ?? 10
        let weight = exercise.wrappedValue.weight ?? 0
        exercise.wrappedValue.setDetails = (0..<count).map { index in
            exercise.wrappedValue.setDetails?[safe: index] ?? WorkoutSetEntry(reps: reps, weight: weight)
        }
        exercise.wrappedValue.sets = Double(count)
    }

    private func addSet(_ exercise: Binding<WorkoutExercise>) {
        var details = exercise.wrappedValue.setDetails ?? []
        guard details.count < gymMaxSets else { return }
        let last = details.last ?? WorkoutSetEntry(reps: exercise.wrappedValue.reps ?? 10, weight: exercise.wrappedValue.weight ?? 0)
        details.append(last)
        exercise.wrappedValue.setDetails = details
        exercise.wrappedValue.sets = Double(details.count)
    }

    private func removeSet(_ exercise: Binding<WorkoutExercise>, at index: Int) {
        guard var details = exercise.wrappedValue.setDetails, details.count > 1, details.indices.contains(index) else { return }
        details.remove(at: index)
        exercise.wrappedValue.setDetails = details
        exercise.wrappedValue.sets = Double(details.count)
    }

    private func moveExercise(_ id: String, direction: Int) {
        guard let index = exercises.firstIndex(where: { $0.id == id }) else { return }
        let group = exercises[index].group
        let groupIndices = exercises.indices.filter { exercises[$0].group == group }
        guard let position = groupIndices.firstIndex(of: index) else { return }
        let swapPosition = position + direction
        guard groupIndices.indices.contains(swapPosition) else { return }
        exercises.swapAt(index, groupIndices[swapPosition])
        AdminHaptics.light()
    }

    private func setBinding(_ exercise: Binding<WorkoutExercise>, index: Int, keyPath: WritableKeyPath<WorkoutSetEntry, Double>) -> Binding<Double> {
        Binding(
            get: {
                guard let details = exercise.wrappedValue.setDetails, details.indices.contains(index) else { return 0 }
                return details[index][keyPath: keyPath]
            },
            set: { value in
                guard var details = exercise.wrappedValue.setDetails, details.indices.contains(index) else { return }
                details[index][keyPath: keyPath] = value
                exercise.wrappedValue.setDetails = details
                exercise.wrappedValue.sets = Double(details.count)
            }
        )
    }

    private func save() async {
        if duration < 1 {
            error = "Duration is required."
            return
        }
        if groups.isEmpty {
            error = "Select at least one muscle group."
            return
        }
        if exercises.isEmpty {
            error = "Add at least one exercise."
            return
        }
        isSaving = true
        message = ""
        error = ""
        defer { isSaving = false }
        let body: [String: Any] = [
            "date": selectedDate,
            "isRestDay": false,
            "durationMin": duration,
            "groups": Array(groups),
            "exercises": exercises.map(exercisePayload),
        ]
        do {
            if let current, selectedDate != today {
                let _: WorkoutSession = try await session.api.sendJSON("/api/gym/\(current._id)", method: "PATCH", body: body)
            } else {
                let _: WorkoutSession = try await session.api.sendJSON("/api/gym", method: "POST", body: body)
            }
            let savedMessage = isEditingSession ? "Updated session" : "Logged session"
            AdminHaptics.success()
            formOpen = false
            await load()
            message = savedMessage
        } catch {
            self.error = error.localizedDescription
        }
    }

    private func saveRestDay() async {
        isSaving = true
        error = ""
        defer { isSaving = false }
        let body: [String: Any] = [
            "date": selectedDate,
            "isRestDay": true,
            "durationMin": 0,
            "groups": [],
            "exercises": [],
        ]
        do {
            if let current, selectedDate != today {
                let _: WorkoutSession = try await session.api.sendJSON("/api/gym/\(current._id)", method: "PATCH", body: body)
            } else {
                let _: WorkoutSession = try await session.api.sendJSON("/api/gym", method: "POST", body: body)
            }
            pending = nil
            AdminHaptics.success()
            formOpen = false
            await load()
            message = "Rest day logged"
        } catch {
            self.error = error.localizedDescription
        }
    }

    private func exercisePayload(_ exercise: WorkoutExercise) -> [String: Any] {
        var row: [String: Any] = [
            "group": exercise.group,
            "name": exercise.name,
        ]
        if let exerciseId = exercise.exerciseId { row["exerciseId"] = exerciseId }
        if exercise.group == "cardio" {
            if let cardioType = exercise.cardioType { row["cardioType"] = cardioType }
            if let distanceKm = exercise.distanceKm { row["distanceKm"] = distanceKm }
            if let durationMin = exercise.durationMin { row["durationMin"] = durationMin }
            return row
        }
        if let details = exercise.setDetails, !details.isEmpty {
            row["setDetails"] = details.map { ["reps": $0.reps, "weight": $0.weight] }
            row["sets"] = details.count
        } else {
            if let sets = exercise.sets { row["sets"] = sets }
            if let reps = exercise.reps { row["reps"] = reps }
            if let weight = exercise.weight { row["weight"] = weight }
        }
        return row
    }

    private func deleteSession(_ workout: WorkoutSession) async {
        do {
            try await session.api.sendAction("/api/gym/\(workout._id)", method: "DELETE")
            pending = nil
            if workout.date == selectedDate {
                selectedDate = today
                formOpen = false
            }
            await load()
        } catch {
            self.error = error.localizedDescription
        }
    }

    private func sessionSubtitle(_ workout: WorkoutSession) -> String {
        if workout.isRestDay == true { return "Rest day" }
        let groups = workout.groups.compactMap { MuscleGroup(rawValue: $0)?.label }.joined(separator: ", ")
        let duration = Int(workout.durationMin ?? 0)
        let count = workout.exercises.count
        let volume = sessionVolume(workout.exercises)
        return [
            groups,
            duration > 0 ? "\(duration) min" : nil,
            count > 0 ? "\(count) exercises" : nil,
            volume > 0 ? "\(Int(volume.rounded())) kg" : nil,
        ]
        .compactMap { $0 }
        .filter { !$0.isEmpty }
        .joined(separator: " · ")
    }

    private func exerciseSummary(_ exercise: WorkoutExercise) -> String {
        lastPerformedLabel(
            ExerciseHistoryEntry(
                name: exercise.name,
                group: exercise.group,
                sets: exercise.sets,
                reps: exercise.reps,
                weight: exercise.weight,
                setDetails: exercise.setDetails,
                cardioType: exercise.cardioType,
                distanceKm: exercise.distanceKm,
                durationMin: exercise.durationMin
            )
        ) ?? ""
    }

    private func lastPerformedLabel(_ entry: ExerciseHistoryEntry?) -> String? {
        guard let entry else { return nil }
        if entry.group == "cardio" {
            let parts = [
                entry.distanceKm.map { "\($0.clean)km" },
                entry.durationMin.map { "\($0.clean)m" },
            ].compactMap { $0 }
            return parts.isEmpty ? nil : parts.joined(separator: " · ")
        }
        if let details = entry.setDetails, !details.isEmpty {
            let weights = details.map(\.weight)
            let min = weights.min() ?? 0
            let max = weights.max() ?? 0
            if min == max { return "\(details.count) sets @ \(min.clean)kg" }
            return "\(details.count) sets · \(min.clean)–\(max.clean)kg"
        }
        if let sets = entry.sets, let reps = entry.reps, let weight = entry.weight {
            return "\(sets.clean)×\(reps.clean) @ \(weight.clean)kg"
        }
        return nil
    }

    private func sessionVolume(_ exercises: [WorkoutExercise]) -> Double {
        exercises.reduce(0) { total, exercise in
            if exercise.group == "cardio" { return total }
            if let details = exercise.setDetails, !details.isEmpty {
                return total + details.reduce(0) { $0 + $1.reps * $1.weight }
            }
            return total + (exercise.sets ?? 0) * (exercise.reps ?? 0) * (exercise.weight ?? 0)
        }
    }
}

private struct FlowExerciseChips: View {
    let items: [GymExercise]
    let addedIDs: Set<String>
    let addedNames: Set<String>
    let lastLabel: (GymExercise) -> String?
    let disabled: Bool
    let onAdd: (GymExercise) -> Void

    var body: some View {
        FlexibleChipWrap(items: items) { item in
            let added = addedIDs.contains(item._id) || addedNames.contains(item.name)
            Button {
                onAdd(item)
            } label: {
                VStack(alignment: .leading, spacing: 2) {
                    Text(item.name)
                        .font(.subheadline.weight(.medium))
                    if let last = lastLabel(item), !added {
                        Text(last)
                            .font(.caption2)
                            .foregroundStyle(AdminTheme.text)
                    }
                }
                .padding(.horizontal, 10)
                .padding(.vertical, 8)
                .foregroundStyle(AdminTheme.text)
                .background(
                    added ? Color.secondary.opacity(0.08) : Color.accentColor.opacity(0.10),
                    in: RoundedRectangle(cornerRadius: 12, style: .continuous)
                )
            }
            .buttonStyle(.plain)
            .disabled(disabled || added)
        }
        .padding(.vertical, 4)
    }
}

private struct FlexibleChipWrap<Item: Identifiable, Chip: View>: View {
    let items: [Item]
    @ViewBuilder let chip: (Item) -> Chip

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            ForEach(rows, id: \.self) { row in
                HStack(spacing: 8) {
                    ForEach(row, id: \.self) { index in
                        chip(items[index])
                    }
                    Spacer(minLength: 0)
                }
            }
        }
    }

    private var rows: [[Int]] {
        stride(from: 0, to: items.count, by: 2).map { start in
            Array(start..<min(start + 2, items.count))
        }
    }
}

private struct GymExercisePicker: View {
    let catalog: [GymExercise]
    let selectedGroups: Set<String>
    let addedIDs: Set<String>
    let historyByName: [String: ExerciseHistoryEntry]
    let lastLabel: (ExerciseHistoryEntry?) -> String?
    let onAdd: (GymExercise) -> Void
    @Environment(\.dismiss) private var dismiss
    @State private var query = ""

    private var visibleGroups: [MuscleGroup] {
        let groups = selectedGroups.isEmpty ? MuscleGroup.allCases : MuscleGroup.allCases.filter { selectedGroups.contains($0.rawValue) }
        return groups.filter { group in
            !filtered(for: group).isEmpty
        }
    }

    var body: some View {
        NavigationStack {
            List {
                if visibleGroups.isEmpty {
                    Text(query.isEmpty ? "No exercises in the catalog yet." : "No matching exercises.")
                        .foregroundStyle(AdminTheme.text)
                }
                ForEach(visibleGroups) { group in
                    Section(group.label) {
                        ForEach(filtered(for: group)) { item in
                            let added = addedIDs.contains(item._id)
                            Button {
                                onAdd(item)
                            } label: {
                                HStack {
                                    VStack(alignment: .leading, spacing: 2) {
                                        Text(item.name)
                                            .foregroundStyle(AdminTheme.text)
                                        if let last = lastLabel(historyByName[item.name]), !added {
                                            Text("Last: \(last)")
                                                .font(.caption)
                                                .foregroundStyle(AdminTheme.text)
                                        }
                                    }
                                    Spacer()
                                    if added {
                                        Image(systemName: "checkmark")
                                            .foregroundStyle(AdminTheme.text)
                                    }
                                }
                            }
                            .disabled(added)
                        }
                    }
                }
            }
            .searchable(text: $query, prompt: "Search exercises")
            .navigationTitle("Add exercise")
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Done") { dismiss() }
                }
            }
        }
    }

    private func filtered(for group: MuscleGroup) -> [GymExercise] {
        catalog
            .filter { $0.group == group.rawValue }
            .filter { query.isEmpty || $0.name.localizedCaseInsensitiveContains(query) }
            .sorted {
                if $0.usageCount != $1.usageCount { return $0.usageCount > $1.usageCount }
                if $0.sortOrder != $1.sortOrder { return $0.sortOrder < $1.sortOrder }
                return $0.name < $1.name
            }
    }
}

private extension Array {
    subscript(safe index: Int) -> Element? {
        indices.contains(index) ? self[index] : nil
    }
}

private extension Double {
    var clean: String {
        rounded() == self ? String(Int(self)) : String(format: "%g", self)
    }
}
