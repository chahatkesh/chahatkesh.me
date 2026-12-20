import { NextResponse } from "next/server";
import { getSessionState } from "~/lib/auth";

// GET - Check session status
export async function GET() {
  try {
    const state = await getSessionState({ refresh: true });

    if (!state) {
      return NextResponse.json(
        { success: false, authenticated: false, code: "UNAUTHENTICATED" },
        { status: 401 },
      );
    }

    return NextResponse.json({
      success: true,
      authenticated: true,
      ...(state.source === "bearer" ? { token: state.token } : {}),
    });
  } catch (error) {
    console.error("Session check error:", error);
    return NextResponse.json(
      { success: false, authenticated: false },
      { status: 500 },
    );
  }
}
