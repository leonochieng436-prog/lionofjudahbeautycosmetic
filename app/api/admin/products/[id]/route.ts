import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { ensureDatabase } from "@/lib/adminStore";
import { getSessionAdmin } from "@/lib/adminAuth";
import { validateImageDataUrl } from "@/lib/productImageUpload";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getSessionAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const body = await request.json();
  const db = await ensureDatabase();
  const existingResult = await db.query("SELECT * FROM products WHERE id = $1", [id]);
  const existing = existingResult.rows[0];
  if (!existing) return NextResponse.json({ error: "Product not found" }, { status: 404 });
  let image: string | null;
  try {
    image = body.image === undefined ? null : validateImageDataUrl(body.image);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Invalid image" }, { status: 400 });
  }
  if (body.price != null && (!Number.isFinite(Number(body.price)) || Number(body.price) < 0)) {
    return NextResponse.json({ error: "Enter a valid non-negative price" }, { status: 400 });
  }
  if (body.stock != null && (!Number.isInteger(Number(body.stock)) || Number(body.stock) < 0)) {
    return NextResponse.json({ error: "Stock must be a non-negative whole number" }, { status: 400 });
  }
  const now = new Date().toISOString();
  await db.query(`
    UPDATE products SET
      name = COALESCE($1, name),
      brand = COALESCE($2, brand),
      category = COALESCE($3, category),
      price = COALESCE($4, price),
      old_price = CASE WHEN $16 THEN $5::numeric ELSE old_price END,
      stock = COALESCE($6, stock),
      image = COALESCE($7, image),
      images = CASE WHEN $7 IS NULL THEN images ELSE jsonb_build_array($7) END,
      description = COALESCE($8, description),
      ingredients = COALESCE($9, ingredients),
      how_to_use = COALESCE($10, how_to_use),
      featured = COALESCE($11, featured),
      published = COALESCE($12, published),
      sku = COALESCE($13, sku),
      updated_at = $14
    WHERE id = $15
  `, [
    body.name ?? null, body.brand ?? null, body.category ?? null,
    body.price == null ? null : Number(body.price),
    body.oldPrice == null ? null : Number(body.oldPrice),
    body.stock == null ? null : Number(body.stock),
    image, body.description ?? null, body.ingredients ?? null,
    body.howToUse ?? null, body.featured == null ? null : Boolean(body.featured),
    body.published == null ? null : Boolean(body.published),
    body.sku ?? null, now, id, Object.prototype.hasOwnProperty.call(body, "oldPrice")
  ]);
  await db.query(`
    INSERT INTO audit_logs (id, admin_id, action, entity_type, entity_id, details, created_at)
    VALUES ($1,$2,'UPDATE','PRODUCT',$3,$4,$5)
  `, [crypto.randomUUID(), admin.id, id, JSON.stringify(body), now]);
  return NextResponse.json({ success: true });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getSessionAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const db = await ensureDatabase();
  await db.query("DELETE FROM products WHERE id = $1", [id]);
  return NextResponse.json({ success: true });
}
