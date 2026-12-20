import PhotosUI
import SwiftUI
import UIKit
import UniformTypeIdentifiers

struct GalleryView: View {
    @EnvironmentObject private var session: SessionStore
    @State private var images: [GalleryImage] = []
    @State private var isLoading = true
    @State private var error = ""
    @State private var picker: PhotosPickerItem?
    @State private var draft: GalleryDraft?
    @State private var deleteTarget: GalleryImage?
    @State private var isUploading = false

    var body: some View {
        AdminLoadGate(
            isLoading: isLoading,
            hasContent: !images.isEmpty,
            error: error,
            retry: { Task { await load() } }
        ) {
            AdminGridSkeleton(label: "Loading gallery")
        } content: {
            Group {
                if images.isEmpty && !isUploading {
                    AdminUnavailableState(
                        title: "No gallery images",
                        systemImage: "photo",
                        message: "Upload a photo, then fill in the details."
                    ) {
                        PhotosPicker(selection: $picker, matching: .images) {
                            Label("Upload image", systemImage: "photo.badge.plus")
                                .font(.body.weight(.semibold))
                                .padding(.horizontal, 18)
                                .padding(.vertical, 12)
                        }
                        .adminGlassButton(prominent: true)
                        .disabled(isUploading)
                    }
                } else {
                    ScrollView {
                        LazyVStack(alignment: .leading, spacing: 16) {
                            if isUploading {
                                AdminUploadStatus(message: "Next: add title, location, and date.")
                            }
                            if !error.isEmpty {
                                Text(error).foregroundStyle(AdminTheme.text)
                            }
                            LazyVGrid(columns: [GridItem(.flexible(), spacing: 12), GridItem(.flexible(), spacing: 12)], spacing: 12) {
                                ForEach(images) { image in
                                    Button { draft = GalleryDraft(image: image) } label: {
                                        VStack(alignment: .leading, spacing: 8) {
                                            ZStack(alignment: .topTrailing) {
                                                RemoteImage(url: URL(string: image.imageUrl), maxPixel: 420)
                                                    .frame(maxWidth: .infinity)
                                                    .frame(height: 140)
                                                    .clipped()
                                                    .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
                                                if image.isFeatured {
                                                    Text("Featured")
                                                        .font(.caption2.weight(.semibold))
                                                        .padding(.horizontal, 8)
                                                        .padding(.vertical, 4)
                                                        .foregroundStyle(AdminTheme.text)
                                                        .background(Color.accentColor, in: Capsule())
                                                        .padding(8)
                                                }
                                            }
                                            Text(image.title)
                                                .font(.subheadline.weight(.semibold))
                                                .foregroundStyle(AdminTheme.text)
                                                .lineLimit(1)
                                            Text("\(image.location) · \(AdminDates.displayDay(image.date))")
                                                .font(.caption)
                                                .foregroundStyle(AdminTheme.text)
                                                .lineLimit(1)
                                        }
                                    }
                                    .buttonStyle(.plain)
                                    .contextMenu {
                                        Button("Edit") { draft = GalleryDraft(image: image) }
                                        Button("Delete", role: .destructive) { deleteTarget = image }
                                    }
                                }
                            }
                        }
                        .padding(16)
                    }
                }
            }
            .refreshable { await load() }
        }
        .navigationTitle("Gallery")
        .adminScreenBackground()
        .toolbar {
            ToolbarItem(placement: .primaryAction) {
                PhotosPicker(selection: $picker, matching: .images) {
                    Image(systemName: "plus")
                }
                .disabled(isUploading)
                .accessibilityLabel("Upload image")
            }
        }
        .sheet(item: $draft) { item in
            GalleryEditor(draft: item) {
                draft = nil
                Task { await load() }
            }
        }
        .confirmationDialog("Delete image?", isPresented: Binding(get: { deleteTarget != nil }, set: { if !$0 { deleteTarget = nil } }), titleVisibility: .visible) {
            Button("Delete", role: .destructive) {
                if let deleteTarget { Task { await remove(deleteTarget) } }
            }
            Button("Cancel", role: .cancel) { deleteTarget = nil }
        }
        .task {
            CachedLoad.hydrateArray(&images, key: SnapshotKey.gallery)
            if !images.isEmpty { isLoading = false }
            await load()
        }
        .onChange(of: picker) { _, item in Task { await startUpload(item) } }
    }

    private func load() async {
        CachedLoad.hydrateArray(&images, key: SnapshotKey.gallery)
        isLoading = images.isEmpty
        do {
            images = try await session.api.get("/api/gallery")
            SnapshotStore.save(images, key: SnapshotKey.gallery)
            error = ""
        } catch APIError.unauthorized {
            session.handleUnauthorized()
        } catch let caught {
            if images.isEmpty {
                error = caught.localizedDescription
            } else {
                error = caught.localizedDescription
            }
        }
        isLoading = false
    }

    private func startUpload(_ item: PhotosPickerItem?) async {
        guard let item, let data = try? await item.loadTransferable(type: Data.self) else { return }
        isUploading = true
        defer { isUploading = false }
        let compressed = ImageProcessing.compressedJPEG(from: data)
        do {
            let signature = try await session.api.signUpload(context: "gallery")
            let uploaded = try await session.api.uploadToCloudinary(
                data: compressed, filename: "gallery.jpg", mimeType: "image/jpeg",
                signature: signature, resourceType: "image"
            )
            picker = nil
            draft = GalleryDraft(
                image: nil,
                imageUrl: uploaded.secure_url,
                publicId: uploaded.public_id
            )
        } catch { self.error = error.localizedDescription }
    }

    private func remove(_ image: GalleryImage) async {
        do {
            try await session.api.sendAction("/api/gallery/\(image._id)", method: "DELETE")
            deleteTarget = nil
            await load()
        } catch { self.error = error.localizedDescription }
    }
}

struct GalleryDraft: Identifiable {
    var id: String { image?._id ?? publicId }
    var image: GalleryImage?
    var imageUrl: String
    var publicId: String

    init(image: GalleryImage) {
        self.image = image
        self.imageUrl = image.imageUrl
        self.publicId = image.publicId
    }

    init(image: GalleryImage?, imageUrl: String, publicId: String) {
        self.image = image
        self.imageUrl = imageUrl
        self.publicId = publicId
    }
}

struct GalleryEditor: View {
    @EnvironmentObject private var session: SessionStore
    let draft: GalleryDraft
    let onSave: () -> Void
    @State private var title = ""
    @State private var location = ""
    @State private var date = Date()
    @State private var aspect = GalleryAspect.square.rawValue
    @State private var featured = false
    @State private var error = ""
    @State private var isSaving = false

    private var canSave: Bool {
        !title.trimmingCharacters(in: .whitespaces).isEmpty
            && !location.trimmingCharacters(in: .whitespaces).isEmpty
            && !isSaving
    }

    var body: some View {
        NavigationStack {
            Form {
                RemoteImage(url: URL(string: draft.imageUrl), maxPixel: 900, contentMode: .fit)
                    .frame(maxWidth: .infinity)
                    .frame(height: 220)
                    .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
                    .listRowInsets(EdgeInsets())
                TextField("Title", text: $title)
                TextField("Location", text: $location)
                DatePicker("Date", selection: $date, displayedComponents: .date)
                Picker("Aspect", selection: $aspect) {
                    ForEach(GalleryAspect.allCases) { item in
                        Text(item.label).tag(item.rawValue)
                    }
                }
                Toggle("Featured", isOn: $featured)
                if !error.isEmpty { Text(error).foregroundStyle(.red) }
            }
            .navigationTitle(draft.image == nil ? "New image" : "Edit image")
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { onSave() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button(isSaving ? "Saving…" : "Save") { Task { await save() } }
                        .disabled(!canSave)
                }
            }
            .onAppear {
                if let image = draft.image {
                    title = image.title
                    location = image.location
                    date = AdminDates.parseDay(String(image.date.prefix(10)))
                    aspect = image.aspectRatio
                    featured = image.isFeatured
                }
            }
        }
    }

    private func save() async {
        isSaving = true
        defer { isSaving = false }
        do {
            if let image = draft.image {
                let _: GalleryImage = try await session.api.sendJSON(
                    "/api/gallery/\(image._id)",
                    method: "PUT",
                    body: [
                        "title": title,
                        "location": location,
                        "date": AdminDates.isoDay(date),
                        "aspectRatio": aspect,
                        "isFeatured": featured,
                    ]
                )
            } else {
                let _: GalleryImage = try await session.api.sendJSON(
                    "/api/gallery",
                    method: "POST",
                    body: [
                        "title": title,
                        "location": location,
                        "date": AdminDates.isoDay(date),
                        "aspectRatio": aspect,
                        "isFeatured": featured,
                        "imageUrl": draft.imageUrl,
                        "publicId": draft.publicId,
                    ]
                )
            }
            onSave()
        } catch { self.error = error.localizedDescription }
    }
}

struct FilesView: View {
    @EnvironmentObject private var session: SessionStore
    @State private var files: [SharedFile] = []
    @State private var importer = false
    @State private var error = ""
    @State private var rename: SharedFile?
    @State private var newName = ""
    @State private var uploadedFile: SharedFile?
    @State private var deleteTarget: SharedFile?
    @State private var copiedID: String?
    @State private var isUploading = false

    var body: some View {
        List {
            if isUploading {
                AdminUploadStatus(message: "Saving the file, then you can rename or copy the link.")
            }
            if files.isEmpty && !isUploading {
                AdminUnavailableState(
                    title: "No files yet",
                    systemImage: "folder",
                    message: "Upload a file to get a shareable link."
                ) {
                    Button("Upload file") { importer = true }
                        .adminGlassButton(prominent: true)
                }
                .listRowBackground(Color.clear)
            }
            ForEach(files) { file in
                Button {
                    rename = file
                    newName = file.fileName
                } label: {
                    HStack(spacing: 12) {
                        AdminIconBadge(systemImage: "doc.fill", size: 36)
                        VStack(alignment: .leading, spacing: 4) {
                            Text(file.fileName).foregroundStyle(AdminTheme.text)
                            Text(shareURL(file)).font(.caption).foregroundStyle(AdminTheme.text)
                            HStack {
                                if let format = file.format, !format.isEmpty {
                                    Text(format.uppercased())
                                }
                                if let bytes = file.bytes {
                                    Text(ByteCountFormatter.string(fromByteCount: Int64(bytes), countStyle: .file))
                                }
                                if copiedID == file._id {
                                    Text("Copied")
                                        .foregroundStyle(AdminTheme.text)
                                }
                            }
                            .font(.caption2)
                            .foregroundStyle(AdminTheme.text)
                        }
                    }
                }
                .swipeActions {
                    Button("Copy") { copy(file) }
                    Button("Rename") {
                        rename = file
                        newName = file.fileName
                    }
                    Button("Delete", role: .destructive) { deleteTarget = file }
                }
            }
            if !error.isEmpty { Text(error).foregroundStyle(.red) }
        }
        .navigationTitle("Files")
        .adminScreenBackground()
        .scrollContentBackground(.hidden)
        .toolbar {
            ToolbarItem(placement: .primaryAction) {
                Button("Upload", systemImage: "plus") { importer = true }
                    .disabled(isUploading)
                    .accessibilityLabel("Upload file")
            }
        }
        .refreshable { await load() }
        .fileImporter(isPresented: $importer, allowedContentTypes: [.item]) { result in
            Task { await upload(result) }
        }
        .sheet(item: $rename) { file in
            FileDetailsSheet(
                file: file,
                shareURL: shareURL(file),
                name: newName,
                onCopy: { copy(file) },
                onSave: { next in
                    newName = next
                    Task { await saveRename() }
                },
                onCancel: { rename = nil }
            )
        }
        .sheet(item: $uploadedFile) { file in
            FileDetailsSheet(
                file: file,
                shareURL: shareURL(file),
                name: file.fileName,
                title: "File ready",
                onCopy: { copy(file) },
                onSave: { next in
                    rename = file
                    newName = next
                    uploadedFile = nil
                    Task { await saveRename() }
                },
                onCancel: { uploadedFile = nil }
            )
        }
        .confirmationDialog("Delete file?", isPresented: Binding(get: { deleteTarget != nil }, set: { if !$0 { deleteTarget = nil } }), titleVisibility: .visible) {
            Button("Delete", role: .destructive) {
                if let deleteTarget { Task { await remove(deleteTarget) } }
            }
            Button("Cancel", role: .cancel) { deleteTarget = nil }
        }
        .task {
            CachedLoad.hydrateArray(&files, key: SnapshotKey.files)
            await load()
        }
    }

    private func copy(_ file: SharedFile) {
        UIPasteboard.general.string = shareURL(file)
        copiedID = file._id
        AdminHaptics.success()
    }

    private func shareURL(_ file: SharedFile) -> String {
        session.api.baseURL + "/s/\(file._id)"
    }

    private func load() async {
        CachedLoad.hydrateArray(&files, key: SnapshotKey.files)
        do {
            files = try await session.api.get("/api/files")
            SnapshotStore.save(files, key: SnapshotKey.files)
            error = ""
        } catch APIError.unauthorized {
            session.handleUnauthorized()
        } catch let caught {
            error = caught.localizedDescription
        }
    }

    private func upload(_ result: Result<URL, Error>) async {
        isUploading = true
        defer { isUploading = false }
        do {
            let url = try result.get()
            guard url.startAccessingSecurityScopedResource() else { return }
            defer { url.stopAccessingSecurityScopedResource() }
            let raw = try Data(contentsOf: url)
            let data = ImageProcessing.isImage(raw) ? ImageProcessing.compressedJPEG(from: raw) : raw
            let filename = ImageProcessing.isImage(raw)
                ? ((url.deletingPathExtension().lastPathComponent) + ".jpg")
                : url.lastPathComponent
            let signature = try await session.api.signUpload(context: "files")
            let uploaded = try await session.api.uploadToCloudinary(
                data: data,
                filename: filename,
                mimeType: ImageProcessing.isImage(raw) ? "image/jpeg" : "application/octet-stream",
                signature: signature,
                resourceType: "auto"
            )
            let saved: SharedFile = try await session.api.sendJSON(
                "/api/files",
                method: "POST",
                body: [
                    "fileName": filename,
                    "fileUrl": uploaded.secure_url,
                    "publicId": uploaded.public_id,
                    "format": uploaded.format ?? "",
                    "bytes": uploaded.bytes ?? data.count,
                    "resourceType": uploaded.resource_type ?? "auto",
                ]
            )
            await load()
            uploadedFile = saved
        } catch { self.error = error.localizedDescription }
    }

    private func saveRename() async {
        guard let rename else { return }
        do {
            let _: SharedFile = try await session.api.sendJSON(
                "/api/files/\(rename._id)",
                method: "PATCH",
                body: ["fileName": newName]
            )
            self.rename = nil
            await load()
        } catch { self.error = error.localizedDescription }
    }

    private func remove(_ file: SharedFile) async {
        do {
            try await session.api.sendAction("/api/files/\(file._id)", method: "DELETE")
            deleteTarget = nil
            await load()
        } catch { self.error = error.localizedDescription }
    }
}

struct FileDetailsSheet: View {
    let file: SharedFile
    let shareURL: String
    @State var name: String
    var title: String = "File details"
    let onCopy: () -> Void
    let onSave: (String) -> Void
    let onCancel: () -> Void

    var body: some View {
        NavigationStack {
            Form {
                TextField("File name", text: $name)
                LabeledContent("Link", value: shareURL)
                Button {
                    onCopy()
                } label: {
                    Label("Copy share link", systemImage: "link")
                }
                .adminGlassButton(prominent: true)
            }
            .navigationTitle(title)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Done") { onCancel() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Save") { onSave(name.trimmingCharacters(in: .whitespaces)) }
                        .disabled(name.trimmingCharacters(in: .whitespaces).isEmpty || name == file.fileName)
                }
            }
        }
    }
}

struct ExperienceView: View {
    @EnvironmentObject private var session: SessionStore
    @State private var catalog: [ExperienceCatalogItem] = []
    @State private var error = ""

    private var companies: [ExperienceCompanyGroup] {
        var groups: [ExperienceCompanyGroup] = []
        for item in catalog {
            if let index = groups.firstIndex(where: { $0.employer == item.employer }) {
                let existing = groups[index]
                groups[index] = ExperienceCompanyGroup(
                    gallerySlug: existing.gallerySlug,
                    employer: existing.employer,
                    positions: existing.positions + [item]
                )
            } else {
                groups.append(
                    ExperienceCompanyGroup(
                        gallerySlug: item.resolvedGallerySlug,
                        employer: item.employer,
                        positions: [item]
                    )
                )
            }
        }
        return groups
    }

    var body: some View {
        List {
            if companies.isEmpty && error.isEmpty {
                AdminEmptyState(title: "No experience yet", systemImage: "briefcase", message: "Experience entries from the portal will show up here.")
                    .listRowBackground(Color.clear)
            }
            ForEach(companies) { company in
                NavigationLink {
                    ExperienceGalleryView(company: company)
                } label: {
                    HStack(spacing: 12) {
                        AdminIconBadge(systemImage: "briefcase.fill", tint: Color.accentColor, size: 36)
                        VStack(alignment: .leading, spacing: 4) {
                            Text(company.employer)
                            Text(company.rolesLine)
                                .font(.caption)
                                .foregroundStyle(AdminTheme.text)
                        }
                    }
                }
            }
            if !error.isEmpty { Text(error).foregroundStyle(.red) }
        }
        .navigationTitle("Experience")
        .adminScreenBackground()
        .scrollContentBackground(.hidden)
        .refreshable { await load() }
        .task {
            CachedLoad.hydrateArray(&catalog, key: SnapshotKey.experienceCatalog)
            await load()
        }
    }

    private func load() async {
        CachedLoad.hydrateArray(&catalog, key: SnapshotKey.experienceCatalog)
        do {
            catalog = try await session.api.get("/api/experience")
            SnapshotStore.save(catalog, key: SnapshotKey.experienceCatalog)
            error = ""
        } catch let caught {
            error = caught.localizedDescription
        }
    }
}

struct ExperienceGalleryView: View {
    @EnvironmentObject private var session: SessionStore
    let company: ExperienceCompanyGroup
    @State private var images: [ExperienceGalleryImage] = []
    @State private var picker: PhotosPickerItem?
    @State private var error = ""
    @State private var pending: ExperienceDraft?
    @State private var editing: ExperienceGalleryImage?
    @State private var deleteTarget: ExperienceGalleryImage?
    @State private var isUploading = false
    @State private var writeSlug = ""

    var body: some View {
        Group {
            if images.isEmpty && !isUploading {
                VStack(spacing: 0) {
                    if !company.rolesLine.isEmpty {
                        Text(company.rolesLine)
                            .font(.subheadline)
                            .foregroundStyle(AdminTheme.text)
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .padding(.horizontal, 20)
                            .padding(.top, 8)
                    }
                    Spacer()
                    AdminUnavailableState(
                        title: "No highlights",
                        systemImage: "photo",
                        message: "Upload a highlight, then add an optional caption."
                    ) {
                        PhotosPicker(selection: $picker, matching: .images) {
                            Label("Upload highlight", systemImage: "photo.badge.plus")
                                .font(.body.weight(.semibold))
                                .foregroundStyle(AdminTheme.text)
                                .padding(.horizontal, 18)
                                .padding(.vertical, 12)
                        }
                        .adminGlassButton(prominent: true)
                        .disabled(isUploading)
                    }
                    Spacer()
                }
            } else {
                ScrollView {
                    LazyVStack(alignment: .leading, spacing: 20) {
                        if !company.rolesLine.isEmpty {
                            Text(company.rolesLine)
                                .font(.subheadline)
                                .foregroundStyle(AdminTheme.text)
                        }
                        if isUploading {
                            AdminUploadStatus(message: "Next you can add a caption before saving.")
                        }
                        ForEach(images) { image in
                            Button { editing = image } label: {
                                VStack(alignment: .leading, spacing: 8) {
                                    RemoteImage(url: URL(string: image.imageUrl), maxPixel: 720)
                                        .frame(maxWidth: .infinity)
                                        .frame(height: 200)
                                        .clipped()
                                        .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
                                    Text((image.caption?.isEmpty == false) ? image.caption! : "Add caption…")
                                        .font(.subheadline)
                                        .foregroundStyle(AdminTheme.text)
                                }
                            }
                            .buttonStyle(.plain)
                            .contextMenu {
                                Button("Edit") { editing = image }
                                Button("Delete", role: .destructive) { deleteTarget = image }
                            }
                        }
                        if !error.isEmpty { Text(error).foregroundStyle(.red) }
                    }
                    .padding(16)
                }
            }
        }
        .navigationTitle(company.employer)
        .adminScreenBackground()
        .toolbar {
            ToolbarItem(placement: .primaryAction) {
                PhotosPicker(selection: $picker, matching: .images) {
                    Image(systemName: "plus")
                }
                .disabled(isUploading)
                .accessibilityLabel("Upload highlight")
            }
        }
        .refreshable { await load() }
        .task {
            CachedLoad.hydrateArray(&images, key: SnapshotKey.experienceGallery(company.gallerySlug))
            await load()
        }
        .onChange(of: picker) { _, value in Task { await upload(value) } }
        .sheet(item: $pending) { draft in
            ExperienceCaptionEditor(
                imageUrl: draft.imageUrl,
                caption: draft.caption,
                title: "New highlight"
            ) { caption in
                pending = nil
                Task { await savePending(draft, caption: caption) }
            } onCancel: {
                pending = nil
            }
        }
        .sheet(item: $editing) { image in
            ExperienceCaptionEditor(
                imageUrl: image.imageUrl,
                caption: image.caption ?? "",
                title: "Edit caption"
            ) { caption in
                editing = nil
                Task { await saveCaption(image, caption: caption) }
            } onCancel: {
                editing = nil
            }
        }
        .confirmationDialog("Delete highlight?", isPresented: Binding(get: { deleteTarget != nil }, set: { if !$0 { deleteTarget = nil } }), titleVisibility: .visible) {
            Button("Delete", role: .destructive) {
                if let deleteTarget { Task { await remove(deleteTarget) } }
            }
            Button("Cancel", role: .cancel) { deleteTarget = nil }
        }
    }

    private func load() async {
        CachedLoad.hydrateArray(&images, key: SnapshotKey.experienceGallery(company.gallerySlug))
        var merged: [ExperienceGalleryImage] = []
        var seen = Set<String>()
        var lastError: Error?
        let api = session.api
        let slugs = company.lookupSlugs
        await withTaskGroup(of: Result<[ExperienceGalleryImage], Error>.self) { group in
            for slug in slugs {
                group.addTask {
                    let encoded = slug.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? slug
                    do {
                        let batch: [ExperienceGalleryImage] = try await api.get("/api/experience/gallery?slug=\(encoded)")
                        return .success(batch)
                    } catch {
                        return .failure(error)
                    }
                }
            }
            for await result in group {
                switch result {
                case .success(let batch):
                    for image in batch where seen.insert(image._id).inserted {
                        merged.append(image)
                    }
                case .failure(let error):
                    lastError = error
                }
            }
        }
        if !merged.isEmpty || lastError == nil {
            images = merged
            SnapshotStore.save(merged, key: SnapshotKey.experienceGallery(company.gallerySlug))
        }
        if merged.isEmpty, images.isEmpty, let lastError {
            error = lastError.localizedDescription
        } else if merged.isEmpty, let lastError, !images.isEmpty {
            error = lastError.localizedDescription
        } else {
            error = ""
        }
    }

    private func upload(_ picker: PhotosPickerItem?) async {
        guard let picker, let data = try? await picker.loadTransferable(type: Data.self) else { return }
        isUploading = true
        defer { isUploading = false }
        let compressed = ImageProcessing.compressedJPEG(from: data)
        do {
            let signed = try await signExperienceUpload()
            let uploaded = try await session.api.uploadToCloudinary(
                data: compressed, filename: "experience.jpg", mimeType: "image/jpeg",
                signature: signed.signature, resourceType: "image"
            )
            writeSlug = signed.slug
            self.picker = nil
            pending = ExperienceDraft(imageUrl: uploaded.secure_url, publicId: uploaded.public_id)
        } catch { self.error = error.localizedDescription }
    }

    private func signExperienceUpload() async throws -> (slug: String, signature: UploadSignature) {
        var lastError: Error = APIError.message("Unknown experience")
        let candidates = [company.preferredWriteSlug] + company.lookupSlugs
        var seen = Set<String>()
        for slug in candidates where seen.insert(slug).inserted {
            do {
                let signature = try await session.api.signUpload(context: "experience", experienceSlug: slug)
                return (slug, signature)
            } catch {
                lastError = error
            }
        }
        throw lastError
    }

    private func savePending(_ draft: ExperienceDraft, caption: String) async {
        do {
            var body: [String: Any] = [
                "experienceSlug": writeSlug.isEmpty ? company.preferredWriteSlug : writeSlug,
                "imageUrl": draft.imageUrl,
                "publicId": draft.publicId,
            ]
            let trimmed = caption.trimmingCharacters(in: .whitespacesAndNewlines)
            if !trimmed.isEmpty { body["caption"] = trimmed }
            let _: ExperienceGalleryImage = try await session.api.sendJSON(
                "/api/experience/gallery",
                method: "POST",
                body: body
            )
            await load()
        } catch { self.error = error.localizedDescription }
    }

    private func saveCaption(_ image: ExperienceGalleryImage, caption: String) async {
        do {
            let trimmed = caption.trimmingCharacters(in: .whitespacesAndNewlines)
            let _: ExperienceGalleryImage = try await session.api.sendJSON(
                "/api/experience/gallery/\(image._id)",
                method: "PATCH",
                body: ["caption": trimmed]
            )
            await load()
        } catch { self.error = error.localizedDescription }
    }

    private func remove(_ image: ExperienceGalleryImage) async {
        do {
            try await session.api.sendAction("/api/experience/gallery/\(image._id)", method: "DELETE")
            deleteTarget = nil
            await load()
        } catch { self.error = error.localizedDescription }
    }
}

struct ExperienceDraft: Identifiable {
    let id = UUID().uuidString
    let imageUrl: String
    let publicId: String
    var caption = ""
}

struct ExperienceCaptionEditor: View {
    let imageUrl: String
    @State var caption: String
    let title: String
    let onSave: (String) -> Void
    let onCancel: () -> Void

    var body: some View {
        NavigationStack {
            Form {
                RemoteImage(url: URL(string: imageUrl), maxPixel: 900, contentMode: .fit)
                    .frame(maxWidth: .infinity)
                    .frame(height: 240)
                    .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
                TextField("Caption (optional)", text: $caption, axis: .vertical)
                    .lineLimit(3...6)
            }
            .navigationTitle(title)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { onCancel() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Save") { onSave(caption) }
                }
            }
        }
    }
}

struct GistsView: View {
    var body: some View { DocumentsList(kind: .gist) }
}

struct DiagramsView: View {
    var body: some View { DocumentsList(kind: .diagram) }
}

enum DocumentKind { case gist, diagram }

struct DocumentsList: View {
    @EnvironmentObject private var session: SessionStore
    let kind: DocumentKind
    @State private var gists: [GistItem] = []
    @State private var diagrams: [DiagramItem] = []
    @State private var error = ""
    @State private var creating = false
    @State private var copiedID: String?
    @State private var deleteGist: GistItem?
    @State private var deleteDiagram: DiagramItem?

    var body: some View {
        List {
            if kind == .gist {
                if gists.isEmpty && error.isEmpty {
                    AdminUnavailableState(
                        title: "No gists yet",
                        systemImage: "doc.text",
                        message: "Create a markdown note to publish it."
                    ) {
                        Button("New gist") { creating = true }
                            .adminGlassButton(prominent: true)
                    }
                    .listRowBackground(Color.clear)
                }
                ForEach(gists) { item in
                    NavigationLink(item.title) {
                        DocumentEditor(kind: .gist, id: item._id, title: item.title, bodyText: item.markdownContent, slug: item.slug)
                    }
                    .swipeActions {
                        Button(copiedID == item._id ? "Copied" : "Copy link") {
                            UIPasteboard.general.string = session.api.baseURL + "/gists/\(item.slug)"
                            copiedID = item._id
                            AdminHaptics.success()
                        }
                        Button("Delete", role: .destructive) { deleteGist = item }
                    }
                }
            } else {
                if diagrams.isEmpty && error.isEmpty {
                    AdminUnavailableState(
                        title: "No diagrams yet",
                        systemImage: "point.3.connected.trianglepath.dotted",
                        message: "Create a Mermaid diagram to publish it."
                    ) {
                        Button("New diagram") { creating = true }
                            .adminGlassButton(prominent: true)
                    }
                    .listRowBackground(Color.clear)
                }
                ForEach(diagrams) { item in
                    NavigationLink(item.title) {
                        DocumentEditor(kind: .diagram, id: item._id, title: item.title, bodyText: item.mermaidCode, slug: item.slug)
                    }
                    .swipeActions {
                        Button(copiedID == item._id ? "Copied" : "Copy link") {
                            UIPasteboard.general.string = session.api.baseURL + "/diagrams/\(item.slug)"
                            copiedID = item._id
                            AdminHaptics.success()
                        }
                        Button("Delete", role: .destructive) { deleteDiagram = item }
                    }
                }
            }
            if !error.isEmpty { Text(error).foregroundStyle(.red) }
        }
        .navigationTitle(kind == .gist ? "Gists" : "Diagrams")
        .adminScreenBackground()
        .scrollContentBackground(.hidden)
        .refreshable { await load() }
        .toolbar {
            Button("New", systemImage: "plus") { creating = true }
                .accessibilityLabel(kind == .gist ? "New gist" : "New diagram")
        }
        .sheet(isPresented: $creating) {
            NavigationStack {
                DocumentEditor(
                    kind: kind,
                    id: nil,
                    title: "",
                    bodyText: kind == .gist ? DocumentEditor.defaultMarkdown : DocumentEditor.defaultMermaid,
                    slug: ""
                ) {
                    creating = false
                    Task { await load() }
                }
            }
        }
        .confirmationDialog("Delete this item?", isPresented: Binding(
            get: { deleteGist != nil || deleteDiagram != nil },
            set: { if !$0 { deleteGist = nil; deleteDiagram = nil } }
        ), titleVisibility: .visible) {
            Button("Delete", role: .destructive) {
                if let deleteGist { Task { await removeGist(deleteGist) } }
                if let deleteDiagram { Task { await removeDiagram(deleteDiagram) } }
            }
            Button("Cancel", role: .cancel) {
                deleteGist = nil
                deleteDiagram = nil
            }
        }
        .task {
            if kind == .gist {
                CachedLoad.hydrateArray(&gists, key: SnapshotKey.gists)
            } else {
                CachedLoad.hydrateArray(&diagrams, key: SnapshotKey.diagrams)
            }
            await load()
        }
    }

    private func load() async {
        if kind == .gist {
            CachedLoad.hydrateArray(&gists, key: SnapshotKey.gists)
        } else {
            CachedLoad.hydrateArray(&diagrams, key: SnapshotKey.diagrams)
        }
        do {
            if kind == .gist {
                gists = try await session.api.get("/api/gists")
                SnapshotStore.save(gists, key: SnapshotKey.gists)
            } else {
                diagrams = try await session.api.get("/api/diagrams")
                SnapshotStore.save(diagrams, key: SnapshotKey.diagrams)
            }
            error = ""
        } catch let caught { error = caught.localizedDescription }
    }

    private func removeGist(_ item: GistItem) async {
        do {
            try await session.api.sendAction("/api/gists/\(item._id)", method: "DELETE")
            deleteGist = nil
            await load()
        } catch let caught { error = caught.localizedDescription }
    }

    private func removeDiagram(_ item: DiagramItem) async {
        do {
            try await session.api.sendAction("/api/diagrams/\(item._id)", method: "DELETE")
            deleteDiagram = nil
            await load()
        } catch let caught { error = caught.localizedDescription }
    }
}

struct DocumentEditor: View {
    static let defaultMarkdown = """
    # System Design Notes

    Use this page to write and share markdown documents.

    ## Why this exists

    - Capture architecture decisions
    - Share teaching notes publicly
    - Keep docs easy to update from admin
    """

    static let defaultMermaid = """
    flowchart LR
      Browser[Browser] --> CDN[CDN Layer]
      CDN --> Next[Next.js App]
      Next --> API[API Routes]
      API --> DB[(MongoDB)]
      Next --> Cache[(Cache)]
    """

    @EnvironmentObject private var session: SessionStore
    let kind: DocumentKind
    let id: String?
    @State var title: String
    @State var bodyText: String
    let slug: String
    var onDone: (() -> Void)?
    @State private var error = ""
    @State private var copied = false
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        Form {
            TextField("Title", text: $title)
            TextEditor(text: $bodyText)
                .frame(minHeight: 280)
            if !slug.isEmpty {
                Link("Open public page", destination: URL(string: session.api.baseURL + (kind == .gist ? "/gists/\(slug)" : "/diagrams/\(slug)"))!)
                Button {
                    UIPasteboard.general.string = session.api.baseURL + (kind == .gist ? "/gists/\(slug)" : "/diagrams/\(slug)")
                    copied = true
                    AdminHaptics.success()
                } label: {
                    Label(copied ? "Copied" : "Copy share link", systemImage: copied ? "checkmark" : "link")
                }
            }
            if !error.isEmpty { Text(error).foregroundStyle(.red) }
        }
        .navigationTitle(kind == .gist ? (id == nil ? "New gist" : "Gist") : (id == nil ? "New diagram" : "Diagram"))
        .toolbar {
            if id == nil {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { dismiss() }
                }
            }
            ToolbarItem(placement: .confirmationAction) {
                Button("Save") { Task { await save() } }
                    .disabled(title.trimmingCharacters(in: .whitespaces).isEmpty)
            }
        }
    }

    private func save() async {
        do {
            if kind == .gist {
                if let id {
                    let _: GistItem = try await session.api.sendJSON("/api/gists/\(id)", method: "PATCH", body: ["title": title, "markdownContent": bodyText])
                } else {
                    let _: GistItem = try await session.api.sendJSON("/api/gists", method: "POST", body: ["title": title, "markdownContent": bodyText])
                }
            } else if let id {
                let _: DiagramItem = try await session.api.sendJSON("/api/diagrams/\(id)", method: "PATCH", body: ["title": title, "mermaidCode": bodyText])
            } else {
                let _: DiagramItem = try await session.api.sendJSON("/api/diagrams", method: "POST", body: ["title": title, "mermaidCode": bodyText])
            }
            onDone?()
            dismiss()
        } catch { self.error = error.localizedDescription }
    }
}
