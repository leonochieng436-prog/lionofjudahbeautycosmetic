import { NextResponse } from "next/server";
import { ensureDatabase } from "@/lib/adminStore";
import { hashPassword } from "@/lib/adminAuth";
import crypto from "node:crypto";

export async function GET() {
  try {
    const db = await ensureDatabase();
    const result = await db.query("SELECT COUNT(*)::int AS count FROM admins");
    return NextResponse.json({ setupAvailable: result.rows[0].count === 0 });
  } catch (error) {
    console.error("Administrator setup status check failed", error);
    return NextResponse.json({ error: "Unable to check owner setup status" }, { status: 503 });
  }
}

export async function POST(request: Request) {
  const db = await ensureDatabase();
  const count = await db.query("SELECT COUNT(*)::int AS count FROM admins");
  if (count.rows[0].count > 0) {
    return NextResponse.json({ error: "An administrator already exists" }, { status: 403 });
  }

  const body = await request.json();
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  const name = String(body.name ?? "").trim();
  if (!name || !email || password.length < 12) {
    return NextResponse.json({ error: "Name and a 12-character minimum password are required" }, { status: 400 });
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  await db.query(`
    INSERT INTO admins (id, name, email, password_hash, role, active, created_at, updated_at)
    VALUES ($1, $2, $3, $4, 'OWNER', TRUE, $5, $5)
  `, [id, name, email, hashPassword(password), now]);

  return NextResponse.json({ id, email, role: "OWNER" });
}
