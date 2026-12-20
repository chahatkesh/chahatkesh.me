import SwiftUI

struct RootTabView: View {
    @State private var selection = 0
    @State private var gymOpened = false

    var body: some View {
        TabView(selection: $selection) {
            NavigationStack { HabitsView() }
                .tabItem { Label("Habits", systemImage: "checkmark.circle.fill") }
                .tag(0)
            NavigationStack {
                if gymOpened {
                    GymHomeView()
                } else {
                    Color.black.ignoresSafeArea()
                }
            }
            .tabItem { Label("Gym", systemImage: "dumbbell.fill") }
            .tag(1)
            NavigationStack { LogHomeView() }
                .tabItem { Label("Log", systemImage: "book.pages.fill") }
                .tag(2)
            NavigationStack { LibraryHomeView() }
                .tabItem { Label("Library", systemImage: "books.vertical.fill") }
                .tag(3)
        }
        .adminTabChrome()
        .onChange(of: selection) { _, value in
            if value == 1 { gymOpened = true }
        }
    }
}

struct LogHomeView: View {
    var body: some View {
        List {
            Section {
                NavigationLink {
                    PlacesView()
                } label: {
                    AdminDestinationRow(
                        title: "Places",
                        subtitle: "Pin visited places on the map",
                        systemImage: "mappin.and.ellipse"
                    )
                }
                NavigationLink {
                    WatchView()
                } label: {
                    AdminDestinationRow(
                        title: "Watch",
                        subtitle: "Log movies and series you watched",
                        systemImage: "film"
                    )
                }
            }
        }
        .navigationTitle("Log")
        .adminScreenBackground()
        .scrollContentBackground(.hidden)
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
                    AdminDestinationRow(
                        title: "Gallery",
                        subtitle: "Upload and organize public photos",
                        systemImage: "photo.on.rectangle"
                    )
                }
                NavigationLink {
                    FilesView()
                } label: {
                    AdminDestinationRow(
                        title: "Files",
                        subtitle: "Share files with a short link",
                        systemImage: "folder.fill"
                    )
                }
                NavigationLink {
                    ExperienceView()
                } label: {
                    AdminDestinationRow(
                        title: "Experience",
                        subtitle: "Manage highlight images per company",
                        systemImage: "briefcase.fill"
                    )
                }
                NavigationLink {
                    GistsView()
                } label: {
                    AdminDestinationRow(
                        title: "Gists",
                        subtitle: "Write and publish markdown notes",
                        systemImage: "doc.text.fill"
                    )
                }
                NavigationLink {
                    DiagramsView()
                } label: {
                    AdminDestinationRow(
                        title: "Diagrams",
                        subtitle: "Publish Mermaid diagrams",
                        systemImage: "point.3.connected.trianglepath.dotted"
                    )
                }
            }
            Section {
                Button("Sign out", role: .destructive) {
                    Task { await session.logout() }
                }
            }
        }
        .navigationTitle("Library")
        .adminScreenBackground()
        .scrollContentBackground(.hidden)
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
                .adminScreenBackground()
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
