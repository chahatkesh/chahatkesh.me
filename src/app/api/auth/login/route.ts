import { type NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import dbConnect from "~/lib/mongodb";
import Admin from "~/models/admin";
import {
  createSession,
  isNativeAdminClient,
  setSessionCookie,
} from "~/lib/auth";
import { loginSchema } from "~/lib/validations";

// POST - Login
export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const body = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message ?? "Invalid input",
        },
        { status: 400 },
      );
    }

    const { username, password } = parsed.data;

    // Find admin user
    const admin = await Admin.findOne({ username });

    if (!admin) {
      return NextResponse.json(
        { success: false, error: "Invalid credentials" },
        { status: 401 },
      );
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, admin.password);

    if (!isValidPassword) {
      return NextResponse.json(
        { success: false, error: "Invalid credentials" },
        { status: 401 },
      );
    }

    // Create session token
    const token = await createSession(admin._id.toString());
    const cookie = setSessionCookie(token);
    const native = await isNativeAdminClient();

    // Website clients only get the cookie. Native clients also get the JWT.
    const response = NextResponse.json({
      success: true,
      message: "Login successful",
      ...(native ? { token } : {}),
    });

    response.cookies.set(cookie);

    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { success: false, error: "Login failed" },
      { status: 500 },
    );
  }
}
