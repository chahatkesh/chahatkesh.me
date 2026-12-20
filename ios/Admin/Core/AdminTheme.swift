import SwiftUI
import UIKit

enum AdminHaptics {
    static func light() {
        UIImpactFeedbackGenerator(style: .light).impactOccurred()
    }

    static func success() {
        UINotificationFeedbackGenerator().notificationOccurred(.success)
    }

    static func warning() {
        UINotificationFeedbackGenerator().notificationOccurred(.warning)
    }
}

enum AdminTheme {
    static let cardRadius: CGFloat = 22
    static let rowRadius: CGFloat = 16
    static let background = Color.black
    static let text = Color.white
}

extension View {
    @ViewBuilder
    func adminContentCard(cornerRadius: CGFloat = AdminTheme.cardRadius) -> some View {
        self.background(Color.white.opacity(0.08), in: RoundedRectangle(cornerRadius: cornerRadius, style: .continuous))
    }

    @ViewBuilder
    func adminGlassButton(prominent: Bool = false) -> some View {
        if #available(iOS 26.0, *) {
            if prominent {
                self.buttonStyle(.glassProminent)
            } else {
                self.buttonStyle(.glass)
            }
        } else if prominent {
            self.buttonStyle(.borderedProminent)
        } else {
            self.buttonStyle(.bordered)
        }
    }

    @ViewBuilder
    func adminTabChrome() -> some View {
        if #available(iOS 26.0, *) {
            self.tabBarMinimizeBehavior(.onScrollDown)
        } else {
            self
        }
    }

    func adminScreenBackground() -> some View {
        background(AdminTheme.background.ignoresSafeArea())
            .foregroundStyle(AdminTheme.text)
    }

    @ViewBuilder
    func adminFloatingBar() -> some View {
        if #available(iOS 26.0, *) {
            self
                .padding(.horizontal, 16)
                .padding(.vertical, 12)
                .glassEffect(.regular, in: .rect(cornerRadius: 24))
                .padding(.horizontal, 12)
                .padding(.bottom, 8)
        } else {
            self
                .padding(.horizontal)
                .padding(.vertical, 10)
                .background(.bar)
        }
    }
}

struct AdminEmptyState: View {
    let title: String
    let systemImage: String
    let message: String

    var body: some View {
        ContentUnavailableView {
            Label {
                Text(title)
                    .foregroundStyle(AdminTheme.text)
            } icon: {
                Image(systemName: systemImage)
                    .symbolRenderingMode(.hierarchical)
                    .foregroundStyle(Color.accentColor)
            }
        } description: {
            Text(message)
                .foregroundStyle(AdminTheme.text)
        }
    }
}

struct AdminSectionLabel: View {
    let title: String
    let systemImage: String

    var body: some View {
        Label(title, systemImage: systemImage)
            .font(.headline)
            .foregroundStyle(AdminTheme.text)
    }
}

struct AdminIconBadge: View {
    let systemImage: String
    var tint: Color = Color.accentColor
    var size: CGFloat = 36

    var body: some View {
        Image(systemName: systemImage)
            .font(.system(size: size * 0.42, weight: .semibold))
            .symbolRenderingMode(.hierarchical)
            .foregroundStyle(tint)
            .frame(width: size, height: size)
            .background(tint.opacity(0.16), in: RoundedRectangle(cornerRadius: size * 0.28, style: .continuous))
    }
}

struct AdminDestinationRow: View {
    let title: String
    let subtitle: String
    let systemImage: String

    var body: some View {
        HStack(spacing: 14) {
            AdminIconBadge(systemImage: systemImage, size: 42)
            VStack(alignment: .leading, spacing: 3) {
                Text(title)
                    .font(.body.weight(.semibold))
                    .foregroundStyle(AdminTheme.text)
                Text(subtitle)
                    .font(.caption)
                    .foregroundStyle(AdminTheme.text)
            }
            Spacer(minLength: 8)
        }
        .padding(.vertical, 4)
        .contentShape(Rectangle())
    }
}

struct AdminUploadStatus: View {
    let message: String

    var body: some View {
        HStack(spacing: 10) {
            ProgressView()
            Text(message)
                .font(.subheadline)
                .foregroundStyle(AdminTheme.text)
        }
        .padding(.vertical, 4)
    }
}

struct AdminUnavailableState<Actions: View>: View {
    let title: String
    let systemImage: String
    let message: String
    @ViewBuilder var actions: () -> Actions

    var body: some View {
        ContentUnavailableView {
            Label {
                Text(title)
                    .foregroundStyle(AdminTheme.text)
            } icon: {
                Image(systemName: systemImage)
                    .symbolRenderingMode(.hierarchical)
                    .foregroundStyle(Color.accentColor)
            }
        } description: {
            Text(message)
                .foregroundStyle(AdminTheme.text)
        } actions: {
            actions()
                .controlSize(.large)
                .fixedSize(horizontal: false, vertical: true)
        }
    }
}
