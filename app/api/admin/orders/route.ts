import { NextResponse } from "next/server";
import { ensureDatabase } from "@/lib/adminStore";
import { getSessionAdmin } from "@/lib/adminAuth";

export async function GET(request: Request) {
  const admin = await getSessionAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const url = new URL(request.url);
  const search = url.searchParams.get("search")?.trim().toLowerCase() ?? "";
  const status = url.searchParams.get("status") ?? "";
  const db = await ensureDatabase();
  let sql = "SELECT *, total::float AS total FROM orders WHERE 1 = 1";
  const params: Array<string | number | null> = [];
  if (search) {
    sql += " AND (lower(id) LIKE $1 OR lower(full_name) LIKE $2 OR lower(phone) LIKE $3)";
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }
  if (status) {
    sql += ` AND status = $${params.length + 1}`;
    params.push(status);
  }
  sql += " ORDER BY created_at DESC";
  const result = await db.query(sql, params);
  return NextResponse.json(result.rows);
}
