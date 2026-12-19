import PhotosUI
import SwiftUI

let gymDurationPresets = [30, 45, 60, 75, 90]
let gymMaxSets = 4
let gymRecentSessionLimit = 8
let gymRestDayColor = Color(red: 0.357, green: 0.561, blue: 0.831)

extension MuscleGroup {
    var tint: Color {
        switch self {
        case .chest: return Color(red: 1.00, green: 0.42, blue: 0.42)
        case .back: return Color(red: 0.52, green: 0.37, blue: 0.97)
        case .shoulders: return Color(red: 0.30, green: 0.67, blue: 0.97)
        case .biceps: return Color(red: 0.95, green: 0.72, blue: 0.29)
        case .triceps: return Color(red: 1.00, green: 0.57, blue: 0.17)
        case .legs: return Color(red: 0.32, green: 0.81, blue: 0.40)
        case .core: return Color(red: 0.94, green: 0.40, blue: 0.58)
        case .cardio: return Color(red: 0.00, green: 0.83, blue: 0.85)
        }
    }
}

struct GymHomeView: View {
    @State private var tab = 0

    var body: some View {
        VStack(spacing: 0) {
            Picker("Gym", selection: $tab) {
                Text("Log").tag(0)
                Text("Photos").tag(1)
                Text("Exercises").tag(2)
            }
            .pickerStyle(.segmented)
            .padding(.horizontal)
            .padding(.vertical, 10)

            if tab == 0 {
                GymLogView()
            } else if tab == 1 {
                GymPhotosView()
            } else {
                GymExercisesView()
            }
        }
        .navigationTitle("Gym")
    }
}

struct GymExercisesView: View {
    @EnvironmentObject private var session: SessionStore
    @State private var items: [GymExercise] = []
    @State private var filter = "all"
    @State private var error = ""
    @State private var editor: GymExerciseEditorState?
    @State private var deleteTarget: GymExercise?

    private var filtered: [GymExercise] {
        filter == "all" ? items : items.filter { $0.group == filter }
    }

    var body: some View {
        List {
            Section {
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 8) {
                        filterChip("all", label: "All (\(items.count))")
                        ForEach(MuscleGroup.allCases) { group in
                            let count = items.filter { $0.group == group.rawValue }.count
                            filterChip(group.rawValue, label: "\(group.label) (\(count))")
                        }
                    }
                }
            }
            if filtered.isEmpty {
                AdminEmptyState(title: "No exercises", systemImage: "dumbbell", message: "Add an exercise to use it in the workout logger.")
                    .listRowBackground(Color.clear)
            }
            ForEach(filtered) { item in
                Button {
                    editor = GymExerciseEditorState(exercise: item)
                } label: {
                    VStack(alignment: .leading, spacing: 4) {
                        Text(item.name).foregroundStyle(.primary)
                        Text("\(item.group.capitalized) · \(item.usageCount == 0 ? "Unused" : "\(item.usageCount) session\(item.usageCount == 1 ? "" : "s")")")
                            .font(.caption)
                            .foregroundStyle(.secondary)
                    }
                }
                .swipeActions {
                    Button("Edit") { editor = GymExerciseEditorState(exercise: item) }
                    if item.usageCount == 0 {
                        Button("Delete", role: .destructive) { deleteTarget = item }
                    }
                }
            }
            if !error.isEmpty { Text(error).foregroundStyle(.red) }
        }
        .toolbar {
            Button("Add", systemImage: "plus") {
                editor = GymExerciseEditorState(exercise: nil)
            }
            .accessibilityLabel("Add exercise")
        }
        .refreshable { await load() }
        .task { await load() }
        .sheet(item: $editor) { state in
            GymExerciseEditor(state: state) {
                editor = nil
                Task { await load() }
            }
        }
        .confirmationDialog("Delete exercise?", isPresented: Binding(get: { deleteTarget != nil }, set: { if !$0 { deleteTarget = nil } }), titleVisibility: .visible) {
            Button("Delete", role: .destructive) {
                if let deleteTarget { Task { await remove(deleteTarget) } }
            }
            Button("Cancel", role: .cancel) { deleteTarget = nil }
        } message: {
            Text("This removes the exercise from the catalog.")
        }
    }

    private func filterChip(_ value: String, label: String) -> some View {
        let selected = filter == value
        return Button(label) { filter = value }
            .buttonStyle(.plain)
            .font(.caption.weight(.medium))
            .padding(.horizontal, 10)
            .padding(.vertical, 7)
            .foregroundStyle(selected ? Color.primary : Color.secondary)
            .background(selected ? Color.primary.opacity(0.08) : Color.clear, in: Capsule())
            .overlay {
                Capsule().stroke(Color.secondary.opacity(0.18), lineWidth: 1)
            }
    }

    private func load() async {
        do { items = try await session.api.get("/api/gym/exercises") }
        catch { self.error = error.localizedDescription }
    }

    private func remove(_ item: GymExercise) async {
        do {
            try await session.api.sendAction("/api/gym/exercises/\(item._id)", method: "DELETE")
            deleteTarget = nil
            await load()
        } catch { self.error = error.localizedDescription }
    }
}

struct GymExerciseEditorState: Identifiable {
    var id: String { exercise?._id ?? "new" }
    var exercise: GymExercise?
}

struct GymExerciseEditor: View {
    @EnvironmentObject private var session: SessionStore
    let state: GymExerciseEditorState
    let onSave: () -> Void
    @State private var name = ""
    @State private var group = MuscleGroup.chest.rawValue
    @State private var error = ""
    @State private var isSaving = false

    var body: some View {
        NavigationStack {
            Form {
                TextField("Name", text: $name)
                Picker("Group", selection: $group) {
                    ForEach(MuscleGroup.allCases) { item in
                        Text(item.label).tag(item.rawValue)
                    }
                }
                if !error.isEmpty { Text(error).foregroundStyle(.red) }
            }
            .navigationTitle(state.exercise == nil ? "New exercise" : "Edit exercise")
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { onSave() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Save") { Task { await save() } }
                        .disabled(name.trimmingCharacters(in: .whitespaces).isEmpty || isSaving)
                }
            }
            .onAppear {
                if let exercise = state.exercise {
                    name = exercise.name
                    group = exercise.group
                }
            }
        }
    }

    private func save() async {
        isSaving = true
        defer { isSaving = false }
        do {
            if let exercise = state.exercise {
                let _: GymExercise = try await session.api.sendJSON(
                    "/api/gym/exercises/\(exercise._id)",
                    method: "PATCH",
                    body: ["name": name.trimmingCharacters(in: .whitespaces), "group": group]
                )
            } else {
                let _: GymExercise = try await session.api.sendJSON(
                    "/api/gym/exercises",
                    method: "POST",
                    body: ["name": name.trimmingCharacters(in: .whitespaces), "group": group]
                )
            }
            onSave()
        } catch { self.error = error.localizedDescription }
    }
}

struct GymPhotoDraft: Identifiable {
    var id: String { photo?._id ?? publicId }
    var photo: GymProgressPhoto?
    var imageUrl: String
    var publicId: String
}

struct GymPhotosView: View {
    @EnvironmentObject private var session: SessionStore
    @State private var photos: [GymProgressPhoto] = []
    @State private var picker: PhotosPickerItem?
    @State private var error = ""
    @State private var draft: GymPhotoDraft?
    @State private var deleteTarget: GymProgressPhoto?
    @State private var isUploading = false

    var body: some View {
        List {
            PhotosPicker(isUploading ? "Uploading…" : "Upload photo", selection: $picker, matching: .images)
                .disabled(isUploading)
            if isUploading {
                HStack {
                    ProgressView()
                    Text("Preparing the photo for details…")
                        .foregroundStyle(.secondary)
                }
            }
            if photos.isEmpty && !isUploading {
                AdminEmptyState(title: "No photos yet", systemImage: "camera", message: "Upload a photo, then set its date.")
                    .listRowBackground(Color.clear)
            }
            ForEach(photos) { photo in
                Button {
                    draft = GymPhotoDraft(photo: photo, imageUrl: photo.imageUrl, publicId: photo.publicId)
                } label: {
                    VStack(alignment: .leading, spacing: 8) {
                        RemoteImage(url: URL(string: photo.imageUrl), maxPixel: 720)
                            .frame(maxWidth: .infinity)
                            .frame(height: 180)
                            .clipped()
                            .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
                        Text(AdminDates.displayDay(photo.date))
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                    }
                }
                .swipeActions {
                    Button("Edit") {
                        draft = GymPhotoDraft(photo: photo, imageUrl: photo.imageUrl, publicId: photo.publicId)
                    }
                    Button("Delete", role: .destructive) { deleteTarget = photo }
                }
            }
            if !error.isEmpty { Text(error).foregroundStyle(.red) }
        }
        .refreshable { await load() }
        .task { await load() }
        .onChange(of: picker) { _, item in
            Task { await upload(item) }
        }
        .sheet(item: $draft) { item in
            GymPhotoEditor(draft: item) {
                draft = nil
                Task { await load() }
            }
        }
        .confirmationDialog("Delete progress photo?", isPresented: Binding(get: { deleteTarget != nil }, set: { if !$0 { deleteTarget = nil } }), titleVisibility: .visible) {
            Button("Delete", role: .destructive) {
                if let deleteTarget { Task { await remove(deleteTarget) } }
            }
            Button("Cancel", role: .cancel) { deleteTarget = nil }
        }
    }

    private func load() async {
        do { photos = try await session.api.get("/api/gym/photos") }
        catch let caught { error = caught.localizedDescription }
    }

    private func upload(_ item: PhotosPickerItem?) async {
        guard let item, let data = try? await item.loadTransferable(type: Data.self) else { return }
        isUploading = true
        defer { isUploading = false }
        let compressed = ImageProcessing.compressedJPEG(from: data)
        do {
            let signature = try await session.api.signUpload(context: "gym")
            let uploaded = try await session.api.uploadToCloudinary(
                data: compressed, filename: "gym.jpg", mimeType: "image/jpeg",
                signature: signature, resourceType: "image"
            )
            picker = nil
            draft = GymPhotoDraft(photo: nil, imageUrl: uploaded.secure_url, publicId: uploaded.public_id)
        } catch { self.error = error.localizedDescription }
    }

    private func remove(_ photo: GymProgressPhoto) async {
        do {
            try await session.api.sendAction("/api/gym/photos/\(photo._id)", method: "DELETE")
            deleteTarget = nil
            await load()
        } catch { self.error = error.localizedDescription }
    }
}

struct GymPhotoEditor: View {
    @EnvironmentObject private var session: SessionStore
    let draft: GymPhotoDraft
    let onSave: () -> Void
    @State private var date = Date()
    @State private var error = ""
    @State private var isSaving = false

    var body: some View {
        NavigationStack {
            Form {
                RemoteImage(url: URL(string: draft.imageUrl), maxPixel: 900, contentMode: .fit)
                    .frame(maxWidth: .infinity)
                    .frame(height: 280)
                    .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
                DatePicker("Date", selection: $date, displayedComponents: .date)
                if !error.isEmpty { Text(error).foregroundStyle(.red) }
            }
            .navigationTitle(draft.photo == nil ? "Add photo" : "Edit photo")
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { onSave() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button(isSaving ? "Saving…" : "Save") { Task { await save() } }
                        .disabled(isSaving)
                }
            }
            .onAppear {
                if let photo = draft.photo { date = AdminDates.parseDay(photo.date) }
            }
        }
    }

    private func save() async {
        isSaving = true
        defer { isSaving = false }
        do {
            if let photo = draft.photo {
                let _: GymProgressPhoto = try await session.api.sendJSON(
                    "/api/gym/photos/\(photo._id)",
                    method: "PATCH",
                    body: ["date": AdminDates.isoDay(date)]
                )
            } else {
                let _: GymProgressPhoto = try await session.api.sendJSON(
                    "/api/gym/photos",
                    method: "POST",
                    body: [
                        "date": AdminDates.isoDay(date),
                        "imageUrl": draft.imageUrl,
                        "publicId": draft.publicId,
                    ]
                )
            }
            onSave()
        } catch { self.error = error.localizedDescription }
    }
}

