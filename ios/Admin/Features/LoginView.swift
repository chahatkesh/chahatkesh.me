import SwiftUI

struct LoginView: View {
    @EnvironmentObject private var session: SessionStore
    @State private var username = ""
    @State private var password = ""
    @FocusState private var focused: Field?

    private enum Field {
        case username, password
    }

    private var canSubmit: Bool {
        !username.trimmingCharacters(in: .whitespaces).isEmpty && !password.isEmpty && !session.isBusy
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 28) {
                    VStack(spacing: 12) {
                        Image(systemName: "person.crop.circle.badge.checkmark")
                            .font(.system(size: 52, weight: .semibold))
                            .symbolRenderingMode(.hierarchical)
                            .foregroundStyle(Color.accentColor)
                            .padding(18)
                            .background(Color.accentColor.opacity(0.14), in: Circle())
                        Text("Admin")
                            .font(.largeTitle.weight(.bold))
                        Text("Sign in with the same account you use on the web portal.")
                            .font(.subheadline)
                            .foregroundStyle(AdminTheme.text)
                            .multilineTextAlignment(.center)
                    }
                    .padding(.top, 36)

                    VStack(spacing: 12) {
                        TextField("Username", text: $username)
                            .textInputAutocapitalization(.never)
                            .autocorrectionDisabled()
                            .textContentType(.username)
                            .focused($focused, equals: .username)
                            .submitLabel(.next)
                            .onSubmit { focused = .password }
                            .padding(14)
                            .foregroundStyle(AdminTheme.text)
                            .tint(AdminTheme.text)
                            .background(Color.white.opacity(0.08), in: RoundedRectangle(cornerRadius: 14, style: .continuous))
                        SecureField("Password", text: $password)
                            .textContentType(.password)
                            .focused($focused, equals: .password)
                            .submitLabel(.go)
                            .onSubmit { submit() }
                            .padding(14)
                            .foregroundStyle(AdminTheme.text)
                            .tint(AdminTheme.text)
                            .background(Color.white.opacity(0.08), in: RoundedRectangle(cornerRadius: 14, style: .continuous))
                    }

                    if !session.errorMessage.isEmpty {
                        Text(session.errorMessage)
                            .font(.footnote)
                            .foregroundStyle(.red)
                            .frame(maxWidth: .infinity, alignment: .leading)
                    }

                    Button {
                        submit()
                    } label: {
                        Text(session.isBusy ? "Signing in…" : "Continue")
                            .frame(maxWidth: .infinity)
                    }
                    .disabled(!canSubmit)
                    .adminGlassButton(prominent: true)
                    .controlSize(.large)
                }
                .padding(24)
            }
            .scrollDismissesKeyboard(.interactively)
            .adminScreenBackground()
            .navigationBarTitleDisplayMode(.inline)
        }
    }

    private func submit() {
        guard canSubmit else { return }
        Task { await session.login(username: username, password: password) }
    }
}
