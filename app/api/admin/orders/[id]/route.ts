import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { ensureDatabase } from "@/lib/adminStore";
import { getSessionAdmin } from "@/lib/adminAuth";

const allowedStatuses = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED", "REFUNDED"];

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getSessionAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const body = await request.json();
  const status = String(body.status ?? "").toUpperCase();
  if (!allowedStatuses.includes(status)) {
    return NextResponse.json({ error: "Invalid order status" }, { status: 400 });
  }
  const db = await ensureDatabase();
  const orderResult = await db.query("SELECT status FROM orders WHERE id = $1", [id]);
  const order = orderResult.rows[0] as { status: string } | undefined;
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  const now = new Date().toISOString();
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    await client.query("UPDATE orders SET status = $1, updated_at = $2 WHERE id = $3", [status, now, id]);
    if (status === "DELIVERED" && order.status !== "DELIVERED") {
      const itemsResult = await client.query("SELECT product_id, quantity FROM order_items WHERE order_id = $1", [id]);
      const items = itemsResult.rows as Array<{ product_id: string | null; quantity: number }>;
      for (const item of items) {
        if (!item.product_id) continue;
        await client.query("UPDATE products SET stock = stock - $1 WHERE id = $2 AND stock >= $1", [item.quantity, item.product_id]);
      }
    }
    if (status === "CANCELLED" && order.status === "DELIVERED") {
      const itemsResult = await client.query("SELECT product_id, quantity FROM order_items WHERE order_id = $1", [id]);
      const items = itemsResult.rows as Array<{ product_id: string | null; quantity: number }>;
      for (const item of items) {
        if (item.product_id) await client.query("UPDATE products SET stock = stock + $1 WHERE id = $2", [item.quantity, item.product_id]);
      }
    }
    await client.query(`
      INSERT INTO audit_logs (id, admin_id, action, entity_type, entity_id, details, created_at)
      VALUES ($1,$2,'UPDATE_STATUS','ORDER',$3,$4,$5)
    `, [crypto.randomUUID(), admin.id, id, JSON.stringify({ from: order.status, to: status }), now]);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
  return NextResponse.json({ success: true, status });
}
