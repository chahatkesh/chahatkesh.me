import SwiftUI

struct AdminRefreshBanner: View {
    let message: String

    var body: some View {
        if !message.isEmpty {
            Text(message)
                .font(.footnote)
                .foregroundStyle(AdminTheme.text)
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(.horizontal, 16)
                .padding(.vertical, 8)
                .background(Color.white.opacity(0.08))
        }
    }
}

struct AdminLoadGate<Content: View, Skeleton: View>: View {
    let isLoading: Bool
    let hasContent: Bool
    let error: String
    let retry: () -> Void
    @ViewBuilder var skeleton: () -> Skeleton
    @ViewBuilder var content: () -> Content

    var body: some View {
        if hasContent {
            content()
        } else if isLoading {
            skeleton()
        } else if !error.isEmpty {
            ContentUnavailableView {
                Label("Could not load", systemImage: "exclamationmark.triangle")
            } description: {
                Text(error)
            } actions: {
                Button("Try again", action: retry)
                    .adminGlassButton(prominent: true)
            }
            .adminScreenBackground()
        } else {
            content()
        }
    }
}

struct HabitsSkeleton: View {
    var body: some View {
        List {
            Section {
                VStack(alignment: .leading, spacing: 14) {
                    HStack {
                        VStack(alignment: .leading, spacing: 6) {
                            Capsule().fill(Color.white.opacity(0.12)).frame(width: 64, height: 12)
                            Capsule().fill(Color.white.opacity(0.18)).frame(width: 120, height: 22)
                        }
                        Spacer()
                        Capsule().fill(Color.white.opacity(0.12)).frame(width: 72, height: 12)
                    }
                    HStack(spacing: 6) {
                        ForEach(0..<7, id: \.self) { _ in
                            VStack(spacing: 6) {
                                Capsule().fill(Color.white.opacity(0.12)).frame(width: 8, height: 36)
                                Capsule().fill(Color.white.opacity(0.1)).frame(width: 22, height: 8)
                            }
                            .frame(maxWidth: .infinity)
                        }
                    }
                }
                .padding(14)
                .adminContentCard()
                .listRowInsets(EdgeInsets(top: 12, leading: 12, bottom: 12, trailing: 12))
                .listRowBackground(Color.clear)
            }
            Section {
                ForEach(0..<6, id: \.self) { _ in
                    HStack(spacing: 12) {
                        Circle().fill(Color.white.opacity(0.12)).frame(width: 22, height: 22)
                        Capsule().fill(Color.white.opacity(0.14)).frame(height: 14)
                    }
                    .padding(.vertical, 6)
                }
            } header: {
                Text("Today")
            }
        }
        .scrollContentBackground(.hidden)
        .redacted(reason: .placeholder)
        .adminScreenBackground()
        .accessibilityLabel("Loading habits")
    }
}

struct GymLogSkeleton: View {
    var body: some View {
        List {
            Section("Today") {
                ForEach(0..<4, id: \.self) { _ in
                    HStack {
                        Capsule().fill(Color.white.opacity(0.14)).frame(height: 14)
                        Spacer()
                        Capsule().fill(Color.white.opacity(0.1)).frame(width: 48, height: 12)
                    }
                    .padding(.vertical, 8)
                }
            }
            Section("Recent") {
                ForEach(0..<3, id: \.self) { _ in
                    VStack(alignment: .leading, spacing: 8) {
                        Capsule().fill(Color.white.opacity(0.14)).frame(width: 140, height: 14)
                        Capsule().fill(Color.white.opacity(0.1)).frame(height: 12)
                    }
                    .padding(.vertical, 6)
                }
            }
        }
        .scrollContentBackground(.hidden)
        .redacted(reason: .placeholder)
        .adminScreenBackground()
        .accessibilityLabel("Loading gym log")
    }
}

struct AdminListSkeleton: View {
    var rows: Int = 6
    var label: String = "Loading"

    var body: some View {
        List {
            ForEach(0..<rows, id: \.self) { _ in
                HStack(spacing: 12) {
                    RoundedRectangle(cornerRadius: 8, style: .continuous)
                        .fill(Color.white.opacity(0.12))
                        .frame(width: 44, height: 44)
                    VStack(alignment: .leading, spacing: 8) {
                        Capsule().fill(Color.white.opacity(0.14)).frame(height: 14)
                        Capsule().fill(Color.white.opacity(0.1)).frame(width: 120, height: 10)
                    }
                }
                .padding(.vertical, 4)
            }
        }
        .scrollContentBackground(.hidden)
        .redacted(reason: .placeholder)
        .adminScreenBackground()
        .accessibilityLabel(label)
    }
}

struct AdminGridSkeleton: View {
    var label: String = "Loading"

    var body: some View {
        ScrollView {
            LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 12) {
                ForEach(0..<6, id: \.self) { _ in
                    RoundedRectangle(cornerRadius: 16, style: .continuous)
                        .fill(Color.white.opacity(0.1))
                        .aspectRatio(1, contentMode: .fit)
                }
            }
            .padding(16)
        }
        .redacted(reason: .placeholder)
        .adminScreenBackground()
        .accessibilityLabel(label)
    }
}
