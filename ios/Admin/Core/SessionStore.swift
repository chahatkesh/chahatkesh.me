import Foundation
import LocalAuthentication
import SwiftUI

@MainActor
final class SessionStore: ObservableObject {
    @Published var isAuthenticated = false
    @Published var isLocked = false
    @Published var isBusy = false
    @Published var errorMessage = ""

    let api: APIClient

    static let apiBaseURL = "https://www.chahatkesh.me"

    init() {
        UserDefaults.standard.removeObject(forKey: "admin.apiBaseURL")
        api = APIClient(baseURL: Self.apiBaseURL, token: KeychainStore.readToken())
        isAuthenticated = api.token != nil
        isLocked = isAuthenticated
        if isAuthenticated {
            LaunchPrefetch.shared.hydrateFromDisk()
        }
    }

    func restore() async {
        guard api.token != nil else {
            isAuthenticated = false
            isLocked = false
            return
        }
        LaunchPrefetch.shared.start(api: api)
        do {
            let token = try await api.refreshSession()
            KeychainStore.saveToken(token)
            isAuthenticated = true
        } catch {
            signOutLocally()
        }
    }

    func prefetchLaunchData() {
        guard api.token != nil else { return }
        LaunchPrefetch.shared.start(api: api)
    }

    func login(username: String, password: String) async {
        isBusy = true
        errorMessage = ""
        defer { isBusy = false }
        do {
            let token = try await api.login(username: username, password: password)
            KeychainStore.saveToken(token)
            isAuthenticated = true
            isLocked = false
        } catch {
            errorMessage = error.localizedDescription
        }
    }

    func unlock() async {
        let context = LAContext()
        var error: NSError?
        guard context.canEvaluatePolicy(.deviceOwnerAuthentication, error: &error) else {
            isLocked = false
            return
        }
        do {
            let success = try await context.evaluatePolicy(
                .deviceOwnerAuthentication,
                localizedReason: "Unlock Admin"
            )
            if success { isLocked = false }
        } catch {
            errorMessage = "Unlock cancelled."
        }
    }

    func logout() async {
        await api.logout()
        signOutLocally()
    }

    func handleUnauthorized() {
        signOutLocally()
    }

    private func signOutLocally() {
        KeychainStore.deleteToken()
        api.token = nil
        isAuthenticated = false
        isLocked = false
        LaunchPrefetch.shared.reset()
        SnapshotStore.clearAll()
    }
}
