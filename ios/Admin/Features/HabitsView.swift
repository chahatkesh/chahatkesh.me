import SwiftUI

struct HabitsView: View {
    @EnvironmentObject private var session: SessionStore
    @State private var payload: HabitsPayload?
    @State private var analysis: HabitAnalysis?
    @State private var isLoading = true
    @State private var error = ""
    @State private var refreshError = ""
    @State private var tab = 0
    @State private var showEditor = false
    @State private var editing: HabitListItem?
    @State private var selectedDay = 0
    @State private var hideDone = false
    @State private var didNetworkLoad = false
    @State private var todayOverrides: [String: HabitMark] = [:]
    @State private var savingIDs: Set<String> = []

    var body: some View {
        AdminLoadGate(
            isLoading: isLoading,
            hasContent: payload != nil,
            error: error,
            retry: { Task { await load() } }
        ) {
            HabitsSkeleton()
        } content: {
            VStack(spacing: 0) {
                AdminRefreshBanner(message: refreshError)
                Picker("Habits", selection: $tab) {
                    Text("Track").tag(0)
                    Text("List").tag(1)
                    Text("Analysis").tag(2)
                }
                .pickerStyle(.segmented)
                .padding(.horizontal)
                .padding(.vertical, 10)

                if tab == 0 { track }
                else if tab == 1 { list }
                else { analysisView }
            }
        }
        .navigationTitle("Habits")
        .adminScreenBackground()
        .toolbar {
            if tab == 1 {
                Button("Add", systemImage: "plus") {
                    editing = nil
                    showEditor = true
                }
                .accessibilityLabel("Add habit")
            }
        }
        .sheet(isPresented: $showEditor) {
            HabitEditor(habit: editing) {
                showEditor = false
                Task { await load() }
            }
        }
        .task {
            hydrateFromCache()
            await load()
        }
    }

    private var week: HabitAnalysis? { payload?.week }

    private var selectedDate: String {
        guard let week, week.days.indices.contains(selectedDay) else { return payload?.today ?? AdminDates.today() }
        return week.days[selectedDay]
    }

    private var isTodaySelected: Bool {
        selectedDate == (payload?.today ?? AdminDates.today())
    }

    private var todayIndex: Int? {
        guard let week else { return nil }
        return week.days.firstIndex(of: payload?.today ?? AdminDates.today())
    }

    private var track: some View {
        List {
            if let week {
                Section {
                    weekHeader(week)
                        .listRowInsets(EdgeInsets(top: 12, leading: 12, bottom: 12, trailing: 12))
                        .listRowBackground(Color.clear)
                }

                Section {
                    let rows = visibleHabits(week)
                    if rows.isEmpty {
                        AdminEmptyState(
                            title: hideDone && isTodaySelected ? "All done" : "No habits",
                            systemImage: hideDone && isTodaySelected ? "checkmark.circle" : "checklist",
                            message: hideDone && isTodaySelected
                                ? "Every habit for today is complete."
                                : "No habits are scheduled for this day."
                        )
                        .listRowBackground(Color.clear)
                    } else {
                        ForEach(rows) { habit in
                            habitRow(habit, dayIndex: selectedDay)
                        }
                    }
                } header: {
                    HStack {
                        Text(isTodaySelected ? "Today" : "History")
                        Spacer()
                        if isTodaySelected {
                            Toggle("Hide done", isOn: $hideDone)
                                .toggleStyle(.switch)
                                .labelsHidden()
                                .accessibilityLabel("Hide completed habits")
                            Text("Hide done")
                                .font(.caption)
                                .foregroundStyle(AdminTheme.text)
                        }
                    }
                }
            }
        }
        .scrollContentBackground(.hidden)
        .refreshable { await load() }
    }

    private func weekHeader(_ week: HabitAnalysis) -> some View {
        let totals = dailyTotals(week)
        let current = totals.indices.contains(selectedDay) ? totals[selectedDay] : (done: 0, active: 0)
        return VStack(alignment: .leading, spacing: 14) {
            HStack(alignment: .firstTextBaseline) {
                VStack(alignment: .leading, spacing: 4) {
                    Text(isTodaySelected ? "Today" : AdminDates.weekdayShort(selectedDate))
                        .font(.subheadline)
                        .foregroundStyle(AdminTheme.text)
                    Text(progressTitle(done: current.done, active: current.active))
                        .font(.title2.weight(.bold))
                        .foregroundStyle(AdminTheme.text)
                }
                Spacer()
                Text(AdminDates.displayDay(selectedDate))
                    .font(.caption.weight(.medium))
                    .foregroundStyle(AdminTheme.text)
            }
            HStack(spacing: 6) {
                ForEach(Array(week.days.enumerated()), id: \.offset) { index, day in
                    let total = totals[index]
                    Button {
                        selectedDay = index
                        AdminHaptics.light()
                    } label: {
                        VStack(spacing: 6) {
                            Capsule()
                                .fill(Color.secondary.opacity(0.18))
                                .frame(width: 8, height: 36)
                                .overlay(alignment: .bottom) {
                                    Capsule()
                                        .fill(Color.accentColor)
                                        .frame(width: 8, height: max(4, 36 * rate(total)))
                                }
                            Text(day == payload?.today ? "Today" : AdminDates.weekdayShort(day))
                                .font(.caption2)
                                .lineLimit(1)
                        }
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 6)
                        .background(
                            index == selectedDay ? Color.accentColor.opacity(0.12) : Color.clear,
                            in: RoundedRectangle(cornerRadius: 10, style: .continuous)
                        )
                    }
                    .buttonStyle(.plain)
                    .accessibilityLabel("\(AdminDates.displayDay(day)), \(total.done) of \(total.active) done")
                }
            }
        }
        .padding(14)
        .adminContentCard()
    }

    private func habitRow(_ habit: HabitAnalysisRow, dayIndex: Int) -> some View {
        let mark = mark(for: habit, dayIndex: dayIndex)
        let done = mark == .done
        return Button {
            guard isTodaySelected, !habit.fromGym, !savingIDs.contains(habit.id) else { return }
            Task { await check(habit, done: !done) }
        } label: {
            HStack(spacing: 12) {
                Image(systemName: done ? "checkmark.circle.fill" : "circle")
                    .font(.title3)
                    .symbolRenderingMode(.hierarchical)
                    .foregroundStyle(done ? Color.accentColor : AdminTheme.text)
                VStack(alignment: .leading, spacing: 2) {
                    Text(habit.name)
                        .foregroundStyle(AdminTheme.text)
                    if !isTodaySelected {
                        Text(done ? "Done" : "Missed")
                            .font(.caption)
                            .foregroundStyle(AdminTheme.text)
                    }
                }
                Spacer()
                if savingIDs.contains(habit.id) {
                    ProgressView()
                }
            }
            .contentShape(Rectangle())
        }
        .disabled(!isTodaySelected)
        .accessibilityLabel("\(habit.name), \(done ? "done" : "not done")")
    }

    private var list: some View {
        List {
            let habits = payload?.habits ?? []
            if habits.isEmpty {
                AdminUnavailableState(
                    title: "No habits yet",
                    systemImage: "plus.circle",
                    message: "Add a habit and a date range to show it on Today."
                ) {
                    Button("Add habit") {
                        editing = nil
                        showEditor = true
                    }
                    .adminGlassButton(prominent: true)
                }
                .listRowBackground(Color.clear)
            } else {
                ForEach(habits) { habit in
                    Button {
                        guard !habit.locked else { return }
                        editing = habit
                        showEditor = true
                    } label: {
                        VStack(alignment: .leading, spacing: 4) {
                            Text(habit.name).foregroundStyle(AdminTheme.text)
                            Text("\(AdminDates.displayDay(habit.startedOn)) → \(habit.endedOn.map(AdminDates.displayDay) ?? "ongoing")")
                                .font(.caption)
                                .foregroundStyle(AdminTheme.text)
                        }
                    }
                    .swipeActions {
                        if !habit.locked {
                            Button("Delete", role: .destructive) {
                                Task { await delete(habit) }
                            }
                        }
                    }
                }
            }
        }
        .scrollContentBackground(.hidden)
        .refreshable { await load() }
    }

    private var analysisView: some View {
        List {
            if analysis == nil {
                Section {
                    ProgressView()
                        .frame(maxWidth: .infinity)
                        .listRowBackground(Color.clear)
                }
            } else if let analysis {
                Section {
                    LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 10) {
                        analysisStat("Rate", "\(Int((analysis.rate * 100).rounded()))%")
                        analysisStat("Streak", "\(analysis.currentStreak)")
                        analysisStat("Best", "\(analysis.bestStreak)")
                        analysisStat("Perfect", "\(analysis.perfectDays)/\(analysis.trackedDays)")
                    }
                    .listRowInsets(EdgeInsets(top: 8, leading: 12, bottom: 8, trailing: 12))
                    .listRowBackground(Color.clear)
                } header: {
                    Text("Last 30 days")
                }
                ForEach(analysis.habits) { habit in
                    VStack(alignment: .leading, spacing: 6) {
                        HStack {
                            Text(habit.name)
                            Spacer()
                            Text("\(Int((habit.rate * 100).rounded()))%")
                                .font(.caption.weight(.semibold))
                                .foregroundStyle(AdminTheme.text)
                        }
                        ProgressView(value: habit.rate)
                            .tint(Color.accentColor)
                        Text("\(habit.done)/\(habit.active) · streak \(habit.currentStreak)")
                            .font(.caption)
                            .foregroundStyle(AdminTheme.text)
                    }
                    .padding(.vertical, 4)
                }
            }
        }
        .scrollContentBackground(.hidden)
        .refreshable { await load() }
    }

    private func analysisStat(_ title: String, _ value: String) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(title)
                .font(.caption.weight(.medium))
                .foregroundStyle(AdminTheme.text)
            Text(value)
                .font(.title2.weight(.bold))
                .foregroundStyle(AdminTheme.text)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(12)
        .background(Color.white.opacity(0.08), in: RoundedRectangle(cornerRadius: 14, style: .continuous))
    }

    private func visibleHabits(_ week: HabitAnalysis) -> [HabitAnalysisRow] {
        week.habits.filter { habit in
            let current = mark(for: habit, dayIndex: selectedDay)
            if current == .inactive { return false }
            if isTodaySelected && hideDone && current == .done { return false }
            return true
        }
    }

    private func mark(for habit: HabitAnalysisRow, dayIndex: Int) -> HabitMark {
        if dayIndex == todayIndex, let override = todayOverrides[habit.id] { return override }
        guard habit.marks.indices.contains(dayIndex) else { return .inactive }
        return habit.marks[dayIndex]
    }

    private func dailyTotals(_ week: HabitAnalysis) -> [(done: Int, active: Int)] {
        week.days.indices.map { index in
            let marks = week.habits.map { mark(for: $0, dayIndex: index) }.filter { $0 != .inactive }
            return (marks.filter { $0 == .done }.count, marks.count)
        }
    }

    private func rate(_ total: (done: Int, active: Int)) -> CGFloat {
        guard total.active > 0 else { return 0 }
        return CGFloat(total.done) / CGFloat(total.active)
    }

    private func progressTitle(done: Int, active: Int) -> String {
        if active == 0 { return "No habits" }
        if done == active { return "All done" }
        return "\(done) of \(active) done"
    }

    private func hydrateFromCache() {
        LaunchPrefetch.shared.hydrateFromDisk()
        if payload == nil {
            payload = LaunchPrefetch.shared.habitsPayload
                ?? SnapshotStore.load(HabitsPayload.self, key: SnapshotKey.habitsPayload)
        }
        if analysis == nil {
            analysis = LaunchPrefetch.shared.habitsAnalysis
                ?? payload?.analysis
                ?? SnapshotStore.load(HabitAnalysis.self, key: SnapshotKey.habitsAnalysis)
        }
        if payload != nil {
            isLoading = false
            selectLatestDay()
        }
    }

    private func selectLatestDay() {
        if let days = payload?.week.days, !days.isEmpty {
            selectedDay = days.count - 1
        }
    }

    private func applyHabits(_ payload: HabitsPayload) {
        self.payload = payload
        analysis = payload.analysis
        todayOverrides = [:]
        selectLatestDay()
        SnapshotStore.save(payload, key: SnapshotKey.habitsPayload)
        SnapshotStore.save(payload.analysis, key: SnapshotKey.habitsAnalysis)
    }

    private func load() async {
        hydrateFromCache()
        isLoading = payload == nil
        error = ""
        refreshError = ""
        do {
            if !didNetworkLoad {
                await LaunchPrefetch.shared.waitForHabits()
                if let prefetched = LaunchPrefetch.shared.habitsPayload {
                    applyHabits(prefetched)
                    didNetworkLoad = true
                    isLoading = false
                    return
                }
            }

            let freshPayload: HabitsPayload = try await session.api.get("/api/habits")
            applyHabits(freshPayload)
            didNetworkLoad = true
        } catch APIError.unauthorized {
            session.handleUnauthorized()
        } catch {
            if payload == nil {
                self.error = error.localizedDescription
            } else {
                refreshError = error.localizedDescription
            }
        }
        isLoading = false
    }

    private func check(_ habit: HabitAnalysisRow, done: Bool) async {
        savingIDs.insert(habit.id)
        todayOverrides[habit.id] = done ? .done : .missed
        AdminHaptics.light()
        do {
            try await session.api.sendAction(
                "/api/habits/\(habit.id)/check",
                method: "POST",
                body: ["day": payload?.today ?? AdminDates.today(), "done": done]
            )
            AdminHaptics.success()
        } catch {
            todayOverrides[habit.id] = done ? .missed : .done
            self.error = error.localizedDescription
            AdminHaptics.warning()
        }
        savingIDs.remove(habit.id)
    }

    private func delete(_ habit: HabitListItem) async {
        do {
            try await session.api.sendAction("/api/habits/\(habit.id)", method: "DELETE")
            await load()
        } catch {
            self.error = error.localizedDescription
        }
    }
}

struct HabitEditor: View {
    @EnvironmentObject private var session: SessionStore
    let habit: HabitListItem?
    let onSave: () -> Void
    @State private var name = ""
    @State private var startedOn = Date()
    @State private var hasEnd = false
    @State private var endedOn = Date()
    @State private var error = ""
    @State private var isSaving = false
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        NavigationStack {
            Form {
                TextField("Name", text: $name)
                DatePicker("Starts", selection: $startedOn, displayedComponents: .date)
                Toggle("Has end date", isOn: $hasEnd)
                if hasEnd {
                    DatePicker("Ends", selection: $endedOn, displayedComponents: .date)
                }
                if !error.isEmpty { Text(error).foregroundStyle(.red) }
            }
            .navigationTitle(habit == nil ? "New habit" : "Edit habit")
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { dismiss() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Save") { Task { await save() } }
                        .disabled(name.trimmingCharacters(in: .whitespaces).isEmpty || isSaving)
                }
            }
            .onAppear {
                if let habit {
                    name = habit.name
                    startedOn = AdminDates.parseDay(habit.startedOn)
                    if let ended = habit.endedOn {
                        hasEnd = true
                        endedOn = AdminDates.parseDay(ended)
                    }
                }
            }
        }
    }

    private func save() async {
        isSaving = true
        defer { isSaving = false }
        var body: [String: Any] = [
            "name": name,
            "startedOn": AdminDates.isoDay(startedOn),
        ]
        body["endedOn"] = hasEnd ? AdminDates.isoDay(endedOn) : ""
        do {
            if let habit {
                try await session.api.sendAction("/api/habits/\(habit.id)", method: "PATCH", body: body)
            } else {
                try await session.api.sendAction("/api/habits", method: "POST", body: body)
            }
            onSave()
        } catch {
            self.error = error.localizedDescription
        }
    }
}
