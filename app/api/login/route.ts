import { NextResponse, type NextRequest } from "next/server";
import {
  appPassword,
  createSessionToken,
  setSessionCookie,
} from "@/lib/auth";

export async function POST(req: NextRequest) {
  let password = "";
  const ct = req.headers.get("content-type") ?? "";

  try {
    if (ct.includes("application/json")) {
      const body = (await req.json()) as { password?: unknown };
      password = String(body.password ?? "");
    } else {
      const form = await req.formData();
      password = String(form.get("password") ?? "");
    }
  } catch {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }

  if (password !== appPassword()) {
    return NextResponse.json({ error: "wrong password" }, { status: 401 });
  }

  const token = await createSessionToken();
  await setSessionCookie(token);
  return NextResponse.json({ ok: true });
}
