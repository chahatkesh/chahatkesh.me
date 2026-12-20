import Foundation

enum APIError: LocalizedError {
    case invalidURL
    case unauthorized
    case message(String)
    case decoding

    var errorDescription: String? {
        switch self {
        case .invalidURL: return "The API URL is invalid."
        case .unauthorized: return "Session expired. Sign in again."
        case .message(let text): return text
        case .decoding: return "Could not read the server response."
        }
    }
}

final class APIClient {
    let baseURL: String
    var token: String?

    init(baseURL: String, token: String? = nil) {
        self.baseURL = baseURL.trimmingCharacters(in: CharacterSet(charactersIn: "/"))
        self.token = token
    }

    func login(username: String, password: String) async throws -> String {
        let response: LoginResponse = try await send(
            path: "/api/auth/login",
            method: "POST",
            body: ["username": username, "password": password],
            authorized: false
        )
        guard response.success, let token = response.token, !token.isEmpty else {
            throw APIError.message(response.error ?? "Invalid credentials")
        }
        self.token = token
        return token
    }

    func refreshSession() async throws -> String {
        let response: SessionResponse = try await send(
            path: "/api/auth/session",
            method: "GET",
            authorized: true
        )
        guard response.authenticated == true else { throw APIError.unauthorized }
        if let token = response.token, !token.isEmpty {
            self.token = token
            return token
        }
        guard let token else { throw APIError.unauthorized }
        return token
    }

    func logout() async {
        _ = try? await send(
            path: "/api/auth/logout",
            method: "POST",
            authorized: false
        ) as SessionResponse
        token = nil
    }

    func get<T: Decodable>(_ path: String) async throws -> T {
        let envelope: APIEnvelope<T> = try await send(path: path, method: "GET")
        return try unwrap(envelope)
    }

    func sendJSON<T: Decodable>(
        _ path: String,
        method: String,
        body: Any
    ) async throws -> T {
        let envelope: APIEnvelope<T> = try await send(
            path: path,
            method: method,
            body: body
        )
        if envelope.success {
            if let data = envelope.data { return data }
            if T.self == EmptyData.self { return EmptyData() as! T }
        }
        throw APIError.message(envelope.error ?? "Request failed")
    }

    func sendAction(_ path: String, method: String, body: Any? = nil) async throws {
        let envelope: APIEnvelope<EmptyData> = try await send(
            path: path,
            method: method,
            body: body
        )
        if !envelope.success {
            throw APIError.message(envelope.error ?? "Request failed")
        }
    }

    func signUpload(context: String, experienceSlug: String? = nil) async throws -> UploadSignature {
        var body: [String: Any] = ["context": context]
        if let experienceSlug { body["experienceSlug"] = experienceSlug }
        return try await sendJSON("/api/uploads/sign", method: "POST", body: body)
    }

    func uploadToCloudinary(
        data: Data,
        filename: String,
        mimeType: String,
        signature: UploadSignature,
        resourceType: String
    ) async throws -> CloudinaryUploadResult {
        let boundary = UUID().uuidString
        var request = URLRequest(
            url: URL(string: "https://api.cloudinary.com/v1_1/\(signature.cloudName)/\(resourceType)/upload")!
        )
        request.httpMethod = "POST"
        request.setValue("multipart/form-data; boundary=\(boundary)", forHTTPHeaderField: "Content-Type")

        var body = Data()
        func append(_ name: String, _ value: String) {
            body.append("--\(boundary)\r\n".data(using: .utf8)!)
            body.append("Content-Disposition: form-data; name=\"\(name)\"\r\n\r\n".data(using: .utf8)!)
            body.append("\(value)\r\n".data(using: .utf8)!)
        }
        append("api_key", signature.apiKey)
        append("timestamp", String(signature.timestamp))
        append("signature", signature.signature)
        append("folder", signature.folder)
        body.append("--\(boundary)\r\n".data(using: .utf8)!)
        body.append("Content-Disposition: form-data; name=\"file\"; filename=\"\(filename)\"\r\n".data(using: .utf8)!)
        body.append("Content-Type: \(mimeType)\r\n\r\n".data(using: .utf8)!)
        body.append(data)
        body.append("\r\n--\(boundary)--\r\n".data(using: .utf8)!)
        request.httpBody = body

        let (responseData, response) = try await URLSession.shared.data(for: request)
        guard let http = response as? HTTPURLResponse, (200..<300).contains(http.statusCode) else {
            throw APIError.message("Cloudinary upload failed")
        }
        return try JSONDecoder().decode(CloudinaryUploadResult.self, from: responseData)
    }

    private func unwrap<T: Decodable>(_ envelope: APIEnvelope<T>) throws -> T {
        if envelope.success, let data = envelope.data { return data }
        throw APIError.message(envelope.error ?? "Request failed")
    }

    private func send<T: Decodable>(
        path: String,
        method: String,
        body: Any? = nil,
        authorized: Bool = true
    ) async throws -> T {
        guard let url = URL(string: baseURL + path) else { throw APIError.invalidURL }
        var request = URLRequest(url: url)
        request.timeoutInterval = 20
        request.httpMethod = method
        request.setValue("application/json", forHTTPHeaderField: "Accept")
        request.setValue("ios", forHTTPHeaderField: "X-Admin-Client")
        request.cachePolicy = .reloadIgnoringLocalCacheData
        if authorized, let token {
            request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        }
        if let body {
            request.setValue("application/json", forHTTPHeaderField: "Content-Type")
            request.httpBody = try JSONSerialization.data(withJSONObject: body)
        }

        let (data, response) = try await URLSession.shared.data(for: request)
        guard let http = response as? HTTPURLResponse else { throw APIError.decoding }
        if http.statusCode == 401 { throw APIError.unauthorized }
        do {
            return try JSONDecoder().decode(T.self, from: data)
        } catch {
            if let envelope = try? JSONDecoder().decode(APIEnvelope<EmptyData>.self, from: data),
               let message = envelope.error {
                throw APIError.message(message)
            }
            throw APIError.decoding
        }
    }
}
