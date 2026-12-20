import Foundation

enum SnapshotKey {
    static let habitsPayload = "habits.payload.v1"
    static let habitsAnalysis = "habits.analysis.v1"
    static let gymWorkouts = "gym.workouts.v1"
    static let gymCatalog = "gym.catalog.v1"
    static let gymHistory = "gym.history.v1"
    static let gymPhotos = "gym.photos.v1"
    static let gallery = "gallery.v1"
    static let places = "places.v1"
    static let watch = "watch.v1"
    static let files = "files.v1"
    static let experienceCatalog = "experience.catalog.v1"
    static let gists = "gists.v1"
    static let diagrams = "diagrams.v1"

    static func experienceGallery(_ slug: String) -> String {
        "experience.gallery.\(slug).v1"
    }
}

enum SnapshotStore {
    private static let folderName = "AdminSnapshots"
    private static let encoder = JSONEncoder()
    private static let decoder = JSONDecoder()
    private static let lock = NSLock()

    static func load<T: Decodable>(_ type: T.Type, key: String) -> T? {
        lock.lock()
        defer { lock.unlock() }
        guard let url = fileURL(for: key),
              let data = try? Data(contentsOf: url) else { return nil }
        return try? decoder.decode(T.self, from: data)
    }

    static func save<T: Encodable>(_ value: T, key: String) {
        lock.lock()
        defer { lock.unlock() }
        guard let url = fileURL(for: key),
              let data = try? encoder.encode(value) else { return }
        try? FileManager.default.createDirectory(
            at: url.deletingLastPathComponent(),
            withIntermediateDirectories: true
        )
        try? data.write(to: url, options: .atomic)
    }

    static func clearAll() {
        lock.lock()
        defer { lock.unlock() }
        guard let directory = directoryURL() else { return }
        try? FileManager.default.removeItem(at: directory)
    }

    private static func directoryURL() -> URL? {
        FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask).first?
            .appendingPathComponent(folderName, isDirectory: true)
    }

    private static func fileURL(for key: String) -> URL? {
        let safe = key.replacingOccurrences(of: "/", with: "_")
        return directoryURL()?.appendingPathComponent(safe).appendingPathExtension("json")
    }
}

enum CachedLoad {
    static func hydrate<T>(_ value: inout T?, key: String) where T: Decodable {
        if value == nil {
            value = SnapshotStore.load(T.self, key: key)
        }
    }

    static func hydrateArray<T>(_ value: inout [T], key: String) where T: Decodable {
        if value.isEmpty, let cached = SnapshotStore.load([T].self, key: key) {
            value = cached
        }
    }
}
