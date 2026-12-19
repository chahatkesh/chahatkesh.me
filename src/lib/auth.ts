import { SignJWT, jwtVerify } from "jose";
import { cookies, headers } from "next/headers";
import { NextResponse } from "next/server";

// ---------------------------------------------------------------------------
// Auth constants
// ---------------------------------------------------------------------------

const COOKIE_NAME = "admin_session" as const;
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days
const SESSION_EXPIRY = "30d" as const;
const SLIDE_AFTER_SECONDS = 60 * 60 * 24; // re-issue after 1 day of use
export const NATIVE_CLIENT_HEADER = "x-admin-client";
export const NATIVE_CLIENT_VALUE = "ios";

type SessionPayload = {
  userId: string;
  iat?: number;
  exp?: number;
};

type SessionSource = "cookie" | "bearer";

export type SessionState = {
  session: SessionPayload;
  token: string;
  source: SessionSource;
  refreshed: boolean;
};

function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error(
      "JWT_SECRET environment variable is required. " +
        "Generate one with: node -e \"console.log(require('crypto').randomBytes(32).toString('hex'))\"",
    );
  }
  return new TextEncoder().encode(secret);
}

export async function createSession(userId: string) {
  const token = await new SignJWT({ userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(SESSION_EXPIRY)
    .sign(getJwtSecret());

  return token;
}

async function verifySession(token: string): Promise<SessionPayload | null> {
  try {
    const verified = await jwtVerify(token, getJwtSecret());
    const { userId, iat, exp } = verified.payload;
    if (typeof userId !== "string") return null;
    return { userId, iat, exp };
  } catch {
    return null;
  }
}

function shouldRefresh(session: SessionPayload) {
  const now = Math.floor(Date.now() / 1000);
  return !(
    typeof session.iat === "number" && now - session.iat < SLIDE_AFTER_SECONDS
  );
}

async function readSessionCredentials(): Promise<{
  token: string;
  source: SessionSource;
} | null> {
  const headerStore = await headers();
  const authorization = headerStore.get("authorization");
  if (authorization?.toLowerCase().startsWith("bearer ")) {
    const token = authorization.slice(7).trim();
    if (token) return { token, source: "bearer" };
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return { token, source: "cookie" };
}

export async function isNativeAdminClient() {
  const headerStore = await headers();
  return headerStore.get(NATIVE_CLIENT_HEADER) === NATIVE_CLIENT_VALUE;
}

/**
 * Re-issues the session when the current JWT is older than one day.
 * Cookie clients get a new httpOnly cookie. Bearer clients receive the
 * new token from session checks. Route Handlers only — Server Components
 * cannot set cookies here.
 */
async function maybeRefreshSession(
  session: SessionPayload,
  source: SessionSource,
) {
  if (!shouldRefresh(session)) return null;

  const token = await createSession(session.userId);
  if (source === "cookie") {
    const cookieStore = await cookies();
    cookieStore.set(setSessionCookie(token));
  }
  return token;
}

export async function getSessionState(
  options: { refresh?: boolean } = {},
): Promise<SessionState | null> {
  const credentials = await readSessionCredentials();
  if (!credentials) return null;

  const session = await verifySession(credentials.token);
  if (!session) return null;

  let token = credentials.token;
  let refreshed = false;
  if (options.refresh) {
    const nextToken = await maybeRefreshSession(session, credentials.source);
    if (nextToken) {
      token = nextToken;
      refreshed = true;
    }
  }

  return { session, token, source: credentials.source, refreshed };
}

export async function getSession(options: { refresh?: boolean } = {}) {
  const state = await getSessionState(options);
  return state?.session ?? null;
}

export function setSessionCookie(token: string) {
  return {
    name: COOKIE_NAME,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    maxAge: SESSION_MAX_AGE_SECONDS,
    path: "/",
  };
}

// ---------------------------------------------------------------------------
// Auth guard — use in protected API routes
// ---------------------------------------------------------------------------

/**
 * Verifies the admin session from cookies or a Bearer token.
 * Returns the session payload or a 401 NextResponse.
 */
export async function requireAuth(): Promise<
  | { authenticated: true; session: SessionPayload }
  | { authenticated: false; response: NextResponse }
> {
  const session = await getSession({ refresh: true });
  if (!session) {
    return {
      authenticated: false,
      response: NextResponse.json(
        { success: false, error: "Unauthorized", code: "UNAUTHENTICATED" },
        { status: 401 },
      ),
    };
  }
  return { authenticated: true, session };
}

export function clearSessionCookie() {
  return {
    name: COOKIE_NAME,
    value: "",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    maxAge: 0,
    path: "/",
  };
}
