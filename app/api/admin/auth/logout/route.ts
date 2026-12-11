import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { NextRequest } from "next/server";
import { cookies } from "next/headers";
import { ensureDatabase } from "@/lib/adminStore";
import { clearSessionCookie } from "@/lib/adminAuth";

export async function POST(request: NextRequest) {
  const cookieStore = await cookies();
  const token = cookieStore.get("loj_admin_session")?.value;
  if (token) {
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const db = await ensureDatabase();
    await db.query("DELETE FROM sessions WHERE token_hash = $1", [tokenHash]);
  }
  await clearSessionCookie();
  return NextResponse.redirect(new URL("/admin-login", request.url));
}
