import crypto from "node:crypto";
import { cookies } from "next/headers";
import { ensureDatabase } from "./adminStore";

const SESSION_COOKIE = "loj_admin_session";
const SESSION_DAYS = 8;

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [scheme, salt, expected] = stored.split(":");
  if (scheme !== "scrypt" || !salt || !expected) return false;
  const actual = crypto.scryptSync(password, salt, 64);
  const expectedBuffer = Buffer.from(expected, "hex");
  return actual.length === expectedBuffer.length && crypto.timingSafeEqual(actual, expectedBuffer);
}

export async function createSession(adminId: string): Promise<string> {
  const db = await ensureDatabase();
  const token = crypto.randomBytes(32).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const now = new Date();
  const expires = new Date(now.getTime() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await db.query(`
    INSERT INTO sessions (token_hash, admin_id, expires_at, created_at)
    VALUES ($1, $2, $3, $4)
  `, [tokenHash, adminId, expires.toISOString(), now.toISOString()]);
  return token;
}

export async function getSessionAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const db = await ensureDatabase();
  await db.query("DELETE FROM sessions WHERE expires_at <= $1", [new Date().toISOString()]);
  const result = await db.query(`
    SELECT a.id, a.name, a.email, a.role, a.active
    FROM sessions s
    JOIN admins a ON a.id = s.admin_id
    WHERE s.token_hash = $1 AND s.expires_at > $2 AND a.active = TRUE
  `, [tokenHash, new Date().toISOString()]);
  return result.rows[0] as
    | { id: string; name: string; email: string; role: string; active: boolean }
    | undefined ?? null;
}

export async function setSessionCookie(token: string) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}
