import ImageIO
import SwiftUI
import UIKit

@MainActor
final class RemoteImageStore {
    static let shared = RemoteImageStore()

    private let cache = NSCache<NSURL, UIImage>()
    private let session: URLSession

    private init() {
        cache.countLimit = 48
        cache.totalCostLimit = 12 * 1024 * 1024
        let configuration = URLSessionConfiguration.default
        let cacheDirectory = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask).first?
            .appendingPathComponent("AdminThumbnails", isDirectory: true)
        configuration.urlCache = URLCache(
            memoryCapacity: 8 * 1024 * 1024,
            diskCapacity: 40 * 1024 * 1024,
            directory: cacheDirectory
        )
        configuration.requestCachePolicy = .returnCacheDataElseLoad
        configuration.timeoutIntervalForRequest = 20
        session = URLSession(configuration: configuration)
    }

    func image(for url: URL, maxPixel: CGFloat) async -> UIImage? {
        let key = url as NSURL
        if let cached = cache.object(forKey: key) { return cached }
        do {
            let (data, response) = try await session.data(from: url)
            guard let http = response as? HTTPURLResponse, (200..<300).contains(http.statusCode) else {
                return nil
            }
            guard let image = downsample(data: data, maxPixel: maxPixel) else { return nil }
            cache.setObject(image, forKey: key, cost: data.count)
            return image
        } catch {
            return nil
        }
    }

    private func downsample(data: Data, maxPixel: CGFloat) -> UIImage? {
        let options: [CFString: Any] = [
            kCGImageSourceShouldCache: false,
        ]
        guard let source = CGImageSourceCreateWithData(data as CFData, options as CFDictionary) else {
            return UIImage(data: data)
        }
        let scale = UIScreen.main.scale
        let maxDimension = max(maxPixel * scale, 1)
        let downsampleOptions: [CFString: Any] = [
            kCGImageSourceCreateThumbnailFromImageAlways: true,
            kCGImageSourceShouldCacheImmediately: true,
            kCGImageSourceCreateThumbnailWithTransform: true,
            kCGImageSourceThumbnailMaxPixelSize: maxDimension,
        ]
        guard let cgImage = CGImageSourceCreateThumbnailAtIndex(source, 0, downsampleOptions as CFDictionary) else {
            return UIImage(data: data)
        }
        return UIImage(cgImage: cgImage)
    }
}

struct RemoteImage: View {
    let url: URL?
    var maxPixel: CGFloat = 240
    var contentMode: ContentMode = .fill

    @State private var image: UIImage?
    @State private var failed = false

    var body: some View {
        Group {
            if let image {
                Image(uiImage: image)
                    .resizable()
                    .aspectRatio(contentMode: contentMode)
            } else if failed || url == nil {
                Color.secondary.opacity(0.12)
                    .overlay {
                        Image(systemName: "photo")
                            .foregroundStyle(AdminTheme.text)
                    }
            } else {
                Color.secondary.opacity(0.08)
                    .overlay { ProgressView() }
            }
        }
        .task(id: url) {
            failed = false
            image = nil
            guard let url else {
                failed = true
                return
            }
            if let loaded = await RemoteImageStore.shared.image(for: url, maxPixel: maxPixel) {
                image = loaded
            } else {
                failed = true
            }
        }
    }
}

enum WatchArt {
    static func posterURL(_ path: String, size: String = "w185") -> URL? {
        let trimmed = path.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return nil }
        let normalized = trimmed.hasPrefix("/") ? trimmed : "/\(trimmed)"
        return URL(string: "https://image.tmdb.org/t/p/\(size)\(normalized)")
    }
}
