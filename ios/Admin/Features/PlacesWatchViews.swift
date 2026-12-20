import SwiftUI

struct PlacesView: View {
    @EnvironmentObject private var session: SessionStore
    @StateObject private var location = LocationHelper()
    @State private var places: [VisitedPlace] = []
    @State private var isLoading = true
    @State private var error = ""
    @State private var showEditor = false
    @State private var editing: VisitedPlace?

    var body: some View {
        AdminLoadGate(
            isLoading: isLoading,
            hasContent: !places.isEmpty,
            error: error,
            retry: { Task { await load() } }
        ) {
            AdminListSkeleton(label: "Loading places")
        } content: {
            List {
                if !error.isEmpty && !places.isEmpty {
                    Text(error).foregroundStyle(AdminTheme.text)
                }
                if places.isEmpty {
                    AdminUnavailableState(
                        title: "No places yet",
                        systemImage: "mappin.and.ellipse",
                        message: "Add a visited place to pin it on the map."
                    ) {
                        Button("Add place") {
                            editing = nil
                            showEditor = true
                        }
                        .adminGlassButton(prominent: true)
                    }
                    .listRowBackground(Color.clear)
                }
                ForEach(places) { place in
                    Button {
                        editing = place
                        showEditor = true
                    } label: {
                        HStack(spacing: 12) {
                            AdminIconBadge(systemImage: "mappin.circle.fill", size: 36)
                            VStack(alignment: .leading, spacing: 4) {
                                Text(place.name).foregroundStyle(AdminTheme.text)
                                Text(place.location).font(.caption).foregroundStyle(AdminTheme.text)
                                Text(AdminDates.displayDay(place.visitedAt))
                                    .font(.caption2)
                                    .foregroundStyle(AdminTheme.text)
                            }
                        }
                    }
                    .swipeActions {
                        Button("Delete", role: .destructive) { Task { await remove(place) } }
                    }
                }
            }
            .scrollContentBackground(.hidden)
            .refreshable { await load() }
        }
        .navigationTitle("Places")
        .adminScreenBackground()
        .toolbar {
            Button("Add", systemImage: "plus") {
                editing = nil
                showEditor = true
            }
            .accessibilityLabel("Add place")
        }
        .sheet(isPresented: $showEditor) {
            PlaceEditor(place: editing, location: location) {
                showEditor = false
                Task { await load() }
            }
        }
        .task {
            CachedLoad.hydrateArray(&places, key: SnapshotKey.places)
            if !places.isEmpty { isLoading = false }
            await load()
        }
    }

    private func load() async {
        CachedLoad.hydrateArray(&places, key: SnapshotKey.places)
        isLoading = places.isEmpty
        error = ""
        do {
            places = try await session.api.get("/api/places")
            SnapshotStore.save(places, key: SnapshotKey.places)
        } catch APIError.unauthorized {
            session.handleUnauthorized()
        } catch let caught {
            error = caught.localizedDescription
        }
        isLoading = false
    }

    private func remove(_ place: VisitedPlace) async {
        do {
            try await session.api.sendAction("/api/places/\(place._id)", method: "DELETE")
            await load()
        } catch { self.error = error.localizedDescription }
    }
}

struct PlaceEditor: View {
    @EnvironmentObject private var session: SessionStore
    let place: VisitedPlace?
    @ObservedObject var location: LocationHelper
    let onSave: () -> Void

    @State private var name = ""
    @State private var note = ""
    @State private var locationName = ""
    @State private var latitude = ""
    @State private var longitude = ""
    @State private var visitedAt = Date()
    @State private var error = ""

    var body: some View {
        NavigationStack {
            Form {
                TextField("Name", text: $name)
                DatePicker("Visited", selection: $visitedAt, displayedComponents: .date)
                TextField("Latitude", text: $latitude).keyboardType(.decimalPad)
                TextField("Longitude", text: $longitude).keyboardType(.decimalPad)
                Button {
                    location.request()
                } label: {
                    Label("Use current location", systemImage: "location.fill")
                }
                .adminGlassButton()
                TextField("Location name", text: $locationName)
                TextField("Short note", text: $note)
                if !error.isEmpty { Text(error).foregroundStyle(.red) }
                if !location.errorMessage.isEmpty { Text(location.errorMessage).foregroundStyle(.red) }
            }
            .navigationTitle(place == nil ? "New place" : "Edit place")
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { onSave() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Save") { Task { await save() } }
                }
            }
            .onAppear {
                if let place {
                    name = place.name
                    note = place.shortNote ?? ""
                    locationName = place.location
                    latitude = String(place.latitude)
                    longitude = String(place.longitude)
                    visitedAt = ISO8601DateFormatter().date(from: place.visitedAt) ?? AdminDates.parseDay(String(place.visitedAt.prefix(10)))
                }
            }
            .onChange(of: location.coordinate?.latitude) { _, _ in
                Task { await fillFromGPS() }
            }
        }
    }

    private func fillFromGPS() async {
        guard let coordinate = location.coordinate else { return }
        latitude = String(coordinate.latitude)
        longitude = String(coordinate.longitude)
        do {
            struct LocationName: Decodable { let location: String }
            let result: LocationName = try await session.api.get(
                "/api/places/reverse-geocode?latitude=\(coordinate.latitude)&longitude=\(coordinate.longitude)"
            )
            locationName = result.location
            if name.isEmpty { name = result.location }
        } catch {
            self.error = error.localizedDescription
        }
    }

    private func save() async {
        let body: [String: Any] = [
            "name": name,
            "location": locationName,
            "shortNote": note,
            "visitedAt": AdminDates.isoDay(visitedAt),
            "latitude": Double(latitude) ?? 0,
            "longitude": Double(longitude) ?? 0,
        ]
        do {
            if let place {
                let _: VisitedPlace = try await session.api.sendJSON("/api/places/\(place._id)", method: "PATCH", body: body)
            } else {
                let _: VisitedPlace = try await session.api.sendJSON("/api/places", method: "POST", body: body)
            }
            onSave()
        } catch { self.error = error.localizedDescription }
    }
}

struct WatchView: View {
    @EnvironmentObject private var session: SessionStore
    @State private var items: [WatchItem] = []
    @State private var isLoading = true
    @State private var error = ""
    @State private var editing: WatchItem?
    @State private var adding = false
    @State private var theatreOnly = false
    @State private var showAll = false
    @State private var deleteTarget: WatchItem?

    private let recentLimit = 8

    private var visibleItems: [WatchItem] {
        theatreOnly ? items.filter(\.watchedInTheatre) : items
    }

    private var listedItems: [WatchItem] {
        showAll || visibleItems.count <= recentLimit ? visibleItems : Array(visibleItems.prefix(recentLimit))
    }

    private var totalRuntimeLabel: String {
        AdminDates.displayRuntime(visibleItems.reduce(0) { $0 + max($1.runtime, 0) })
    }

    var body: some View {
        AdminLoadGate(
            isLoading: isLoading,
            hasContent: !items.isEmpty,
            error: error,
            retry: { Task { await load() } }
        ) {
            AdminListSkeleton(label: "Loading watch list")
        } content: {
            List {
                if !error.isEmpty && !items.isEmpty {
                    Text(error).foregroundStyle(AdminTheme.text)
                }
                Section {
                    Picker("Filter", selection: $theatreOnly) {
                        Text("All (\(items.count))").tag(false)
                        Text("Theatre (\(items.filter(\.watchedInTheatre).count))").tag(true)
                    }
                    .pickerStyle(.segmented)
                    if !totalRuntimeLabel.isEmpty {
                        LabeledContent("Runtime", value: totalRuntimeLabel)
                    }
                }

                Section("Watched") {
                    if visibleItems.isEmpty {
                        AdminUnavailableState(
                            title: theatreOnly ? "No theatre titles yet" : "Nothing logged yet",
                            systemImage: "film",
                            message: theatreOnly ? "Mark a title as watched in a theatre to see it here." : "Search TMDB and add a movie or series."
                        ) {
                            if !theatreOnly {
                                Button("Add title") { adding = true }
                                    .adminGlassButton(prominent: true)
                            }
                        }
                        .listRowBackground(Color.clear)
                    }
                    ForEach(listedItems) { item in
                        Button {
                            editing = item
                        } label: {
                            watchRow(item)
                        }
                        .swipeActions {
                            Button("Edit") { editing = item }
                            Button("Delete", role: .destructive) { deleteTarget = item }
                        }
                    }
                    if visibleItems.count > recentLimit {
                        Button(showAll ? "Show less" : "Show \(visibleItems.count - recentLimit) older titles") {
                            showAll.toggle()
                        }
                        .font(.subheadline.weight(.semibold))
                    }
                }
            }
        }
        .navigationTitle("Watch")
        .adminScreenBackground()
        .scrollContentBackground(.hidden)
        .toolbar {
            Button("Add", systemImage: "plus") { adding = true }
                .accessibilityLabel("Add title")
        }
        .refreshable { await load() }
        .sheet(isPresented: $adding) {
            WatchAddSheet(savedKeys: Set(items.map { "\($0.mediaType)-\($0.tmdbId)" })) {
                adding = false
                Task { await load() }
            }
        }
        .sheet(item: $editing) { item in
            WatchEditor(item: item) {
                editing = nil
                Task { await load() }
            }
        }
        .confirmationDialog("Delete title?", isPresented: Binding(get: { deleteTarget != nil }, set: { if !$0 { deleteTarget = nil } }), titleVisibility: .visible) {
            Button("Delete", role: .destructive) {
                if let deleteTarget { Task { await remove(deleteTarget) } }
            }
            Button("Cancel", role: .cancel) { deleteTarget = nil }
        } message: {
            if let deleteTarget {
                Text("This removes \"\(deleteTarget.title)\" from your watch list.")
            }
        }
        .task {
            CachedLoad.hydrateArray(&items, key: SnapshotKey.watch)
            if !items.isEmpty { isLoading = false }
            await load()
        }
        .onChange(of: theatreOnly) { _, _ in showAll = false }
    }

    private func watchRow(_ item: WatchItem) -> some View {
        HStack(spacing: 12) {
            RemoteImage(url: WatchArt.posterURL(item.posterPath), maxPixel: 120)
                .frame(width: 42, height: 62)
                .clipShape(RoundedRectangle(cornerRadius: 6, style: .continuous))
            VStack(alignment: .leading, spacing: 4) {
                Text(item.title).foregroundStyle(AdminTheme.text)
                Text(watchMeta(item))
                    .font(.caption)
                    .foregroundStyle(AdminTheme.text)
            }
        }
    }

    private func watchMeta(_ item: WatchItem) -> String {
        [
            item.mediaType == "tv" ? "Series" : "Movie",
            item.year,
            AdminDates.displayRuntime(item.runtime),
            AdminDates.displayMonth(item.watchedMonth),
            item.watchedInTheatre ? "Theatre" : nil,
        ]
        .compactMap { value in
            guard let value, !value.isEmpty else { return nil }
            return value
        }
        .joined(separator: " · ")
    }

    private func load() async {
        CachedLoad.hydrateArray(&items, key: SnapshotKey.watch)
        isLoading = items.isEmpty
        do {
            items = try await session.api.get("/api/watch")
            SnapshotStore.save(items, key: SnapshotKey.watch)
            error = ""
        } catch APIError.unauthorized {
            session.handleUnauthorized()
        } catch let caught {
            error = caught.localizedDescription
        }
        isLoading = false
    }

    private func remove(_ item: WatchItem) async {
        do {
            try await session.api.sendAction("/api/watch/\(item._id)", method: "DELETE")
            deleteTarget = nil
            await load()
        } catch { self.error = error.localizedDescription }
    }
}

struct WatchAddSheet: View {
    @EnvironmentObject private var session: SessionStore
    let savedKeys: Set<String>
    let onSave: () -> Void
    @State private var query = ""
    @State private var results: [WatchSearchResult] = []
    @State private var selected: WatchSearchResult?
    @State private var month = Date()
    @State private var theatre = false
    @State private var searchStatus = "Type a movie or series name."
    @State private var error = ""
    @State private var isSearching = false
    @State private var isSaving = false
    @State private var searchTask: Task<Void, Never>?

    var body: some View {
        NavigationStack {
            Form {
                Section("Search TMDB") {
                    TextField("e.g. Interstellar", text: $query)
                        .textInputAutocapitalization(.words)
                        .onChange(of: query) { _, value in
                            scheduleSearch(value)
                        }
                    Text(isSearching ? "Searching TMDB…" : searchStatus)
                        .font(.caption)
                        .foregroundStyle(AdminTheme.text)
                    ForEach(results) { result in
                        let key = "\(result.mediaType)-\(result.tmdbId)"
                        let alreadySaved = savedKeys.contains(key)
                        Button {
                            selected = result
                        } label: {
                            HStack(spacing: 12) {
                                RemoteImage(url: WatchArt.posterURL(result.posterPath), maxPixel: 120)
                                    .frame(width: 42, height: 62)
                                    .clipShape(RoundedRectangle(cornerRadius: 6, style: .continuous))
                                VStack(alignment: .leading, spacing: 4) {
                                    Text(result.title).foregroundStyle(AdminTheme.text)
                                    Text([
                                        result.mediaType == "tv" ? "Series" : "Movie",
                                        result.year,
                                        alreadySaved ? "Already added" : nil,
                                    ].compactMap { $0 }.filter { !$0.isEmpty }.joined(separator: " · "))
                                    .font(.caption)
                                    .foregroundStyle(AdminTheme.text)
                                }
                                Spacer()
                                if selected?.id == result.id {
                                    Image(systemName: "checkmark.circle.fill")
                                        .foregroundStyle(.tint)
                                }
                            }
                        }
                        .disabled(alreadySaved)
                    }
                }
                Section("Watched") {
                    DatePicker("Month", selection: $month, displayedComponents: .date)
                    Toggle("Watched in a theatre", isOn: $theatre)
                }
                if !error.isEmpty { Text(error).foregroundStyle(.red) }
            }
            .navigationTitle("Add title")
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { onSave() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button(isSaving ? "Saving…" : "Add") { Task { await save() } }
                        .disabled(selected == nil || isSaving)
                }
            }
        }
    }

    private func scheduleSearch(_ value: String) {
        searchTask?.cancel()
        selected = nil
        let trimmed = value.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else {
            results = []
            searchStatus = "Type a movie or series name."
            isSearching = false
            return
        }
        isSearching = true
        searchTask = Task {
            try? await Task.sleep(nanoseconds: 350_000_000)
            guard !Task.isCancelled else { return }
            await search(trimmed)
        }
    }

    private func search(_ trimmed: String) async {
        do {
            let encoded = trimmed.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? trimmed
            let found: [WatchSearchResult] = try await session.api.get("/api/watch/search?q=\(encoded)")
            guard !Task.isCancelled else { return }
            results = found
            searchStatus = found.isEmpty ? "No movies or series matched that search." : "Pick a result to add it."
        } catch {
            results = []
            searchStatus = error.localizedDescription
        }
        isSearching = false
    }

    private func save() async {
        guard let selected else { return }
        isSaving = true
        defer { isSaving = false }
        do {
            let _: WatchItem = try await session.api.sendJSON(
                "/api/watch",
                method: "POST",
                body: [
                    "tmdbId": selected.tmdbId,
                    "mediaType": selected.mediaType,
                    "watchedMonth": AdminDates.month(now: month),
                    "watchedInTheatre": theatre,
                ]
            )
            onSave()
        } catch { self.error = error.localizedDescription }
    }
}

struct WatchEditor: View {
    @EnvironmentObject private var session: SessionStore
    let item: WatchItem
    let onSave: () -> Void
    @State private var month = Date()
    @State private var theatre = false
    @State private var error = ""

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    HStack(spacing: 12) {
                        RemoteImage(url: WatchArt.posterURL(item.posterPath, size: "w342"), maxPixel: 240)
                            .frame(width: 72, height: 108)
                            .clipShape(RoundedRectangle(cornerRadius: 8, style: .continuous))
                        VStack(alignment: .leading, spacing: 6) {
                            Text(item.title).font(.headline)
                            Text([
                                item.mediaType == "tv" ? "Series" : "Movie",
                                item.year,
                                AdminDates.displayRuntime(item.runtime),
                            ].filter { !$0.isEmpty }.joined(separator: " · "))
                            .font(.caption)
                            .foregroundStyle(AdminTheme.text)
                        }
                    }
                    if !item.overview.isEmpty {
                        Text(item.overview)
                            .font(.subheadline)
                            .foregroundStyle(AdminTheme.text)
                    }
                }
                DatePicker("Watched", selection: $month, displayedComponents: .date)
                Toggle("Theatre", isOn: $theatre)
                if !error.isEmpty { Text(error).foregroundStyle(.red) }
            }
            .navigationTitle(item.title)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { onSave() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Save") { Task { await save() } }
                }
            }
            .onAppear {
                theatre = item.watchedInTheatre
                month = AdminDates.parseDay("\(item.watchedMonth)-01")
            }
        }
    }

    private func save() async {
        do {
            let _: WatchItem = try await session.api.sendJSON(
                "/api/watch/\(item._id)",
                method: "PATCH",
                body: [
                    "watchedMonth": AdminDates.month(now: month),
                    "watchedInTheatre": theatre,
                ]
            )
            onSave()
        } catch { self.error = error.localizedDescription }
    }
}
