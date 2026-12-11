import { NextResponse } from "next/server";
import { ensureDatabase } from "@/lib/adminStore";
import { getSessionAdmin } from "@/lib/adminAuth";

export async function GET() {
  const admin = await getSessionAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = await ensureDatabase();
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();

  const totalsResult = await db.query(`
    SELECT
      (SELECT COALESCE(SUM(total), 0) FROM orders WHERE status = 'DELIVERED') AS revenue,
      (SELECT COUNT(*) FROM orders) AS orders,
      (SELECT COUNT(*) FROM products) AS products,
      (SELECT COUNT(*) FROM customers) AS customers,
      (SELECT COUNT(*) FROM orders WHERE status = 'PENDING') AS pending,
      (SELECT COUNT(*) FROM orders WHERE status = 'DELIVERED') AS completed,
      (SELECT COUNT(*) FROM orders WHERE status = 'CANCELLED') AS cancelled,
      (SELECT COUNT(*) FROM products WHERE stock <= 5 AND stock > 0) AS lowStock
  `);
  const totals = totalsResult.rows[0];

  const recentOrdersResult = await db.query(`
    SELECT id, full_name AS customer, total::float AS total, status, created_at
    FROM orders ORDER BY created_at DESC LIMIT 8
  `);
  const recentOrders = recentOrdersResult.rows;

  const salesResult = await db.query(`
    SELECT substr(created_at::text, 1, 10) AS date,
           COALESCE(SUM(total), 0)::float AS revenue,
           COUNT(*) AS orders
    FROM orders
    WHERE created_at >= $1
    GROUP BY substr(created_at::text, 1, 10)
    ORDER BY date DESC
  `, [today]);
  const sales = salesResult.rows;

  return NextResponse.json({ totals, recentOrders, sales });
}
