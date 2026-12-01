import { NextResponse } from "next/server";
import { postApi } from "@/lib/api";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // Forward to the external iShop backend registration endpoint.
    const data = await postApi<{ message?: string; user?: unknown }>(
      "/user/user-signup",
      body,
    );

    return NextResponse.json(data);
  } catch (err: unknown) {
    const e = err as Error & { status?: number; data?: unknown };
    return NextResponse.json(
      { error: e.message || "Registration failed", data: e.data },
      { status: e.status ?? 500 },
    );
  }
}

