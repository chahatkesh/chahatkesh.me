import SwiftUI

@main
struct AdminApp: App {
    @StateObject private var session = SessionStore()

    init() {
        URLCache.shared = URLCache(memoryCapacity: 4 * 1024 * 1024, diskCapacity: 8 * 1024 * 1024)
    }

    var body: some Scene {
        WindowGroup {
            RootView()
                .environmentObject(session)
                .task { await session.restore() }
        }
    }
}

struct RootView: View {
    @EnvironmentObject private var session: SessionStore

    var body: some View {
        Group {
            if session.isAuthenticated && session.isLocked {
                LockView()
            } else if session.isAuthenticated {
                RootTabView()
            } else {
                LoginView()
            }
        }
        .animation(.snappy(duration: 0.28), value: session.isAuthenticated)
        .animation(.snappy(duration: 0.28), value: session.isLocked)
    }
}

struct LockView: View {
    @EnvironmentObject private var session: SessionStore

    var body: some View {
        VStack(spacing: 24) {
            Spacer()
            Image(systemName: "lock.fill")
                .font(.system(size: 36, weight: .semibold))
                .foregroundStyle(.tint)
                .padding(22)
                .background(.thinMaterial, in: Circle())
            VStack(spacing: 8) {
                Text("Admin is locked")
                    .font(.title2.weight(.semibold))
                Text("Use Face ID or your device passcode to continue.")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                    .multilineTextAlignment(.center)
            }
            if !session.errorMessage.isEmpty {
                Text(session.errorMessage)
                    .font(.footnote)
                    .foregroundStyle(.red)
            }
            Button {
                Task { await session.unlock() }
            } label: {
                Text("Unlock")
                    .frame(maxWidth: .infinity)
            }
            .adminGlassButton(prominent: true)
            .controlSize(.large)
            Button("Sign out", role: .destructive) {
                Task { await session.logout() }
            }
            Spacer()
        }
        .padding(28)
        .task { await session.unlock() }
    }
}
