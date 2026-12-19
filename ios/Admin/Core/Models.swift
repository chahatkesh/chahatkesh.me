import Foundation

struct APIEnvelope<T: Decodable>: Decodable {
    let success: Bool
    let data: T?
    let error: String?
    let message: String?
    let authenticated: Bool?
    let token: String?
}

struct EmptyData: Decodable {}

struct LoginResponse: Decodable {
    let success: Bool
    let error: String?
    let token: String?
}

struct SessionResponse: Decodable {
    let success: Bool
    let authenticated: Bool?
    let token: String?
}

struct HabitListItem: Decodable, Identifiable, Hashable {
    let id: String
    let name: String
    let startedOn: String
    let endedOn: String?
    let locked: Bool
}

enum HabitMark: String, Decodable {
    case done, missed, inactive
}

struct HabitAnalysisRow: Decodable, Identifiable, Hashable {
    let id: String
    let name: String
    let fromGym: Bool
    let done: Int
    let active: Int
    let rate: Double
    let currentStreak: Int
    let bestStreak: Int
    let marks: [HabitMark]
}

struct HabitAnalysis: Decodable {
    let from: String
    let to: String
    let days: [String]
    let rate: Double
    let done: Int
    let active: Int
    let perfectDays: Int
    let trackedDays: Int
    let currentStreak: Int
    let bestStreak: Int
    let habits: [HabitAnalysisRow]
}

struct HabitsPayload: Decodable {
    let today: String
    let week: HabitAnalysis
    let habits: [HabitListItem]
}

struct GalleryImage: Decodable, Identifiable, Hashable {
    var id: String { _id }
    let _id: String
    let title: String
    let location: String
    let date: String
    let aspectRatio: String
    let imageUrl: String
    let publicId: String
    let isFeatured: Bool
}

struct VisitedPlace: Decodable, Identifiable, Hashable {
    var id: String { _id }
    let _id: String
    let name: String
    let location: String
    let shortNote: String?
    let visitedAt: String
    let latitude: Double
    let longitude: Double
}

struct WatchItem: Decodable, Identifiable, Hashable {
    var id: String { _id }
    let _id: String
    let tmdbId: Int
    let mediaType: String
    let title: String
    let year: String
    let posterPath: String
    let overview: String
    let runtime: Int
    let watchedMonth: String
    let watchedInTheatre: Bool
}

struct WatchSearchResult: Decodable, Identifiable, Hashable {
    var id: String { "\(mediaType)-\(tmdbId)" }
    let tmdbId: Int
    let mediaType: String
    let title: String
    let year: String
    let posterPath: String
    let overview: String
}

struct WorkoutSetEntry: Codable, Hashable {
    var reps: Double
    var weight: Double
}

struct WorkoutExercise: Codable, Hashable, Identifiable {
    var id: String { "\(group)-\(name)-\(exerciseId ?? "")" }
    var exerciseId: String?
    var group: String
    var name: String
    var sets: Double?
    var reps: Double?
    var weight: Double?
    var setDetails: [WorkoutSetEntry]?
    var cardioType: String?
    var distanceKm: Double?
    var durationMin: Double?
}

struct WorkoutSession: Decodable, Identifiable, Hashable {
    var id: String { _id }
    let _id: String
    let date: String
    let groups: [String]
    let durationMin: Double?
    let exercises: [WorkoutExercise]
    let isRestDay: Bool?
}

struct GymExercise: Decodable, Identifiable, Hashable {
    var id: String { _id }
    let _id: String
    let name: String
    let group: String
    let sortOrder: Int
    let usageCount: Int
}

struct ExerciseHistoryEntry: Decodable, Hashable {
    let name: String
    let group: String
    let sets: Double?
    let reps: Double?
    let weight: Double?
    let setDetails: [WorkoutSetEntry]?
    let cardioType: String?
    let distanceKm: Double?
    let durationMin: Double?
}

struct GymProgressPhoto: Decodable, Identifiable, Hashable {
    var id: String { _id }
    let _id: String
    let date: String
    let imageUrl: String
    let publicId: String
}

struct SharedFile: Decodable, Identifiable, Hashable {
    var id: String { _id }
    let _id: String
    let fileName: String
    let fileUrl: String
    let publicId: String
    let format: String?
    let bytes: Int?
    let resourceType: String?
}

struct DiagramItem: Decodable, Identifiable, Hashable {
    var id: String { _id }
    let _id: String
    let title: String
    let slug: String
    let mermaidCode: String
}

struct GistItem: Decodable, Identifiable, Hashable {
    var id: String { _id }
    let _id: String
    let title: String
    let slug: String
    let markdownContent: String
}

struct ExperienceCatalogItem: Decodable, Identifiable, Hashable {
    var id: String { slug }
    let slug: String
    let employer: String
    let role: String
    let type: String?
    let startDate: String?
    let endDate: String?
    let companyId: String?
    let gallerySlug: String?

    var resolvedGallerySlug: String { gallerySlug ?? companyId ?? slug }

    var dateRange: String? {
        guard let startDate, let endDate, !startDate.isEmpty, !endDate.isEmpty else { return nil }
        return "\(startDate) – \(endDate)"
    }
}

struct ExperienceCompanyGroup: Identifiable, Hashable {
    var id: String { employer }
    let gallerySlug: String
    let employer: String
    let positions: [ExperienceCatalogItem]

    var rolesLine: String {
        ExperienceRolesDisplay.line(for: positions)
    }

    var lookupSlugs: [String] {
        var slugs = [gallerySlug]
        slugs.append(contentsOf: positions.compactMap(\.companyId))
        slugs.append(contentsOf: positions.compactMap(\.gallerySlug))
        slugs.append(employerGallerySlug)
        slugs.append(contentsOf: positions.map(\.slug))
        var seen = Set<String>()
        return slugs.filter { !$0.isEmpty && seen.insert($0).inserted }
    }

    var preferredWriteSlug: String {
        if let companyId = positions.compactMap(\.companyId).first, !companyId.isEmpty {
            return companyId
        }
        if positions.contains(where: { $0.gallerySlug == gallerySlug && $0.slug != gallerySlug }) {
            return gallerySlug
        }
        if positions.count > 1 {
            return employerGallerySlug
        }
        return gallerySlug
    }

    private var employerGallerySlug: String {
        employer
            .lowercased()
            .replacingOccurrences(of: ".", with: "-")
            .replacingOccurrences(of: "[^a-z0-9\\s-]", with: "", options: .regularExpression)
            .trimmingCharacters(in: .whitespacesAndNewlines)
            .replacingOccurrences(of: "\\s+", with: "-", options: .regularExpression)
            .replacingOccurrences(of: "-+", with: "-", options: .regularExpression)
            .trimmingCharacters(in: CharacterSet(charactersIn: "-"))
    }
}

enum ExperienceRolesDisplay {
    static func line(for positions: [ExperienceCatalogItem]) -> String {
        guard !positions.isEmpty else { return "" }
        if positions.count == 1 {
            return segment(for: positions[0])
        }
        if areContinuous(positions) {
            let roles = positions.map(\.role).joined(separator: " & ")
            let start = positions.compactMap(\.startDate).min(by: monthLessThan) ?? positions[0].startDate
            let end = latestEnd(positions.compactMap(\.endDate))
            if let start, let end {
                return "\(roles) · \(start) – \(end)"
            }
            return roles
        }
        return positions.map(segment(for:)).joined(separator: " · ")
    }

    private static func segment(for item: ExperienceCatalogItem) -> String {
        if let dateRange = item.dateRange {
            return "\(item.role) · \(dateRange)"
        }
        return item.role
    }

    private static func areContinuous(_ positions: [ExperienceCatalogItem]) -> Bool {
        let intervals = positions.compactMap { item -> (Int, Int)? in
            guard let start = monthIndex(item.startDate), let end = monthIndex(item.endDate) else { return nil }
            return (start, end)
        }.sorted { $0.0 < $1.0 }
        guard intervals.count == positions.count, let first = intervals.first else { return false }
        var mergedEnd = first.1
        for interval in intervals.dropFirst() {
            if interval.0 <= mergedEnd + 1 {
                mergedEnd = max(mergedEnd, interval.1)
            } else {
                return false
            }
        }
        return true
    }

    private static func latestEnd(_ values: [String]) -> String? {
        if values.contains(where: { $0.lowercased() == "present" }) { return "present" }
        return values.max(by: monthLessThan)
    }

    private static func monthLessThan(_ lhs: String, _ rhs: String) -> Bool {
        (monthIndex(lhs) ?? 0) < (monthIndex(rhs) ?? 0)
    }

    private static func monthIndex(_ value: String?) -> Int? {
        guard let value else { return nil }
        if value.lowercased() == "present" {
            let now = Date()
            let calendar = Calendar(identifier: .gregorian)
            return calendar.component(.year, from: now) * 12 + calendar.component(.month, from: now)
        }
        let formatter = DateFormatter()
        formatter.locale = Locale(identifier: "en_US_POSIX")
        formatter.dateFormat = "MMM yyyy"
        guard let date = formatter.date(from: value) else { return nil }
        let calendar = Calendar(identifier: .gregorian)
        return calendar.component(.year, from: date) * 12 + calendar.component(.month, from: date)
    }
}

struct ExperienceGalleryImage: Decodable, Identifiable, Hashable {
    var id: String { _id }
    let _id: String
    let experienceSlug: String
    let imageUrl: String
    let publicId: String
    let caption: String?
    let order: Int?
}

struct UploadSignature: Decodable {
    let cloudName: String
    let apiKey: String
    let timestamp: Int
    let signature: String
    let folder: String
}

struct CloudinaryUploadResult: Decodable {
    let secure_url: String
    let public_id: String
    let format: String?
    let bytes: Int?
    let resource_type: String?
}

enum MuscleGroup: String, CaseIterable, Identifiable {
    case chest, back, shoulders, biceps, triceps, legs, core, cardio
    var id: String { rawValue }
    var label: String { rawValue.capitalized }
}

enum CardioType: String, CaseIterable, Identifiable {
    case run, cycle, swim, walk
    var id: String { rawValue }
    var label: String { rawValue.capitalized }
}

enum GalleryAspect: String, CaseIterable, Identifiable {
    case square, portrait, landscape
    case bigSquare = "big-square"
    var id: String { rawValue }
    var label: String {
        switch self {
        case .square: return "Square"
        case .portrait: return "Portrait"
        case .landscape: return "Landscape"
        case .bigSquare: return "Big square"
        }
    }
}
