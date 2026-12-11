import { NextResponse } from "next/server";
import { ensureDatabase } from "@/lib/adminStore";
import { createSession, setSessionCookie, verifyPassword } from "@/lib/adminAuth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }

    const db = await ensureDatabase();
    const result = await db.query(`
      SELECT id, name, email, password_hash, role, active
      FROM admins WHERE email = $1 AND active = TRUE
    `, [email]);
    const admin = result.rows[0] as
      | { id: string; name: string; email: string; password_hash: string; role: string; active: boolean }
      | undefined;

    if (!admin || !verifyPassword(password, admin.password_hash)) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const token = await createSession(admin.id);
    await setSessionCookie(token);
    return NextResponse.json({ id: admin.id, name: admin.name, email: admin.email, role: admin.role });
  } catch (error) {
    console.error("Administrator login failed", error);
    return NextResponse.json(
      { error: "Login is temporarily unavailable. Please try again." },
      { status: 503 }
    );
  }
}
