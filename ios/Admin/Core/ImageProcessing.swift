import ImageIO
import UIKit
import UniformTypeIdentifiers

enum ImageProcessing {
    static let maxUploadDimension: CGFloat = 1600
    static let jpegQuality: CGFloat = 0.78

    static func compressedJPEG(from data: Data) -> Data {
        guard let image = downsample(data: data, maxPixel: maxUploadDimension) else { return data }
        return image.jpegData(compressionQuality: jpegQuality) ?? data
    }

    static func isImage(_ data: Data) -> Bool {
        guard let source = CGImageSourceCreateWithData(data as CFData, nil),
              let type = CGImageSourceGetType(source) as String? else { return false }
        return UTType(type)?.conforms(to: .image) == true
    }

    private static func downsample(data: Data, maxPixel: CGFloat) -> UIImage? {
        guard let source = CGImageSourceCreateWithData(data as CFData, [kCGImageSourceShouldCache: false] as CFDictionary) else {
            return UIImage(data: data)
        }
        let options: [CFString: Any] = [
            kCGImageSourceCreateThumbnailFromImageAlways: true,
            kCGImageSourceCreateThumbnailWithTransform: true,
            kCGImageSourceThumbnailMaxPixelSize: maxPixel,
        ]
        guard let cgImage = CGImageSourceCreateThumbnailAtIndex(source, 0, options as CFDictionary) else {
            return UIImage(data: data)
        }
        return UIImage(cgImage: cgImage)
    }
}
