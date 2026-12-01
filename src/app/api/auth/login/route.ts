import { NextResponse } from "next/server";
import { postApi } from "@/lib/api";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // Forward to the external iShop backend login endpoint.
    const data = await postApi<{ accessToken?: string; token?: string; message?: string; user?: unknown }>(
      "/auth/login",
      body,
    );

    return NextResponse.json(data);
  } catch (err: unknown) {
    const e = err as Error & { status?: number; data?: unknown };
    return NextResponse.json(
      { error: e.message || "Login failed", data: e.data },
      { status: e.status ?? 500 },
    );
  }
}

