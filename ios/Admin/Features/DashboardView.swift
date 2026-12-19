import SwiftUI

struct RootTabView: View {
    var body: some View {
        TabView {
            NavigationStack { HabitsView() }
                .tabItem { Label("Habits", systemImage: "checkmark.circle.fill") }
            NavigationStack { GymHomeView() }
                .tabItem { Label("Gym", systemImage: "dumbbell.fill") }
            NavigationStack { LogHomeView() }
                .tabItem { Label("Log", systemImage: "square.and.pencil") }
            NavigationStack { LibraryHomeView() }
                .tabItem { Label("Library", systemImage: "books.vertical.fill") }
        }
        .adminTabChrome()
    }
}

struct LogHomeView: View {
    var body: some View {
        List {
            Section {
                NavigationLink {
                    PlacesView()
                } label: {
                    Label("Places", systemImage: "mappin.and.ellipse")
                }
                NavigationLink {
                    WatchView()
                } label: {
                    Label("Watch", systemImage: "film")
                }
            } footer: {
                Text("Pin visited places and keep a watch log.")
            }
        }
        .navigationTitle("Log")
    }
}

struct LibraryHomeView: View {
    @EnvironmentObject private var session: SessionStore

    var body: some View {
        List {
            Section("Portfolio") {
                NavigationLink {
                    GalleryView()
                } label: {
                    Label("Gallery", systemImage: "photo.on.rectangle")
                }
                NavigationLink {
                    FilesView()
                } label: {
                    Label("Files", systemImage: "folder")
                }
                NavigationLink {
                    ExperienceView()
                } label: {
                    Label("Experience", systemImage: "briefcase")
                }
                NavigationLink {
                    GistsView()
                } label: {
                    Label("Gists", systemImage: "doc.text")
                }
                NavigationLink {
                    DiagramsView()
                } label: {
                    Label("Diagrams", systemImage: "point.3.connected.trianglepath.dotted")
                }
            }
            Section {
                Button("Sign out", role: .destructive) {
                    Task { await session.logout() }
                }
            }
        }
        .navigationTitle("Library")
    }
}

struct AsyncStateView<Content: View>: View {
    let isLoading: Bool
    let error: String
    let retry: () -> Void
    @ViewBuilder var content: () -> Content

    var body: some View {
        if isLoading {
            ProgressView("Loading")
                .frame(maxWidth: .infinity, maxHeight: .infinity)
        } else if !error.isEmpty {
            ContentUnavailableView {
                Label("Could not load", systemImage: "exclamationmark.triangle")
            } description: {
                Text(error)
            } actions: {
                Button("Try again", action: retry)
                    .adminGlassButton(prominent: true)
            }
        } else {
            content()
        }
    }
}
