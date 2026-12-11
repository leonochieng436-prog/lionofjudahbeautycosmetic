import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { ensureDatabase } from "@/lib/adminStore";
import { getSessionAdmin } from "@/lib/adminAuth";
import { validateImageDataUrl } from "@/lib/productImageUpload";

export async function GET(request: Request) {
  const admin = await getSessionAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const url = new URL(request.url);
  const search = url.searchParams.get("search")?.trim().toLowerCase() ?? "";
  const category = url.searchParams.get("category") ?? "";
  const db = await ensureDatabase();
  let sql = "SELECT *, price::float AS price, old_price::float AS old_price FROM products WHERE 1 = 1";
  const params: Array<string | number | null> = [];
  if (search) {
    sql += " AND (lower(name) LIKE $1 OR lower(brand) LIKE $2 OR lower(sku) LIKE $3)";
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }
  if (category) {
    sql += ` AND category = $${params.length + 1}`;
    params.push(category);
  }
  sql += " ORDER BY created_at DESC";
  const result = await db.query(sql, params);
  return NextResponse.json(result.rows);
}

export async function POST(request: Request) {
  const admin = await getSessionAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json();
  const name = String(body.name ?? "").trim();
  if (!name) return NextResponse.json({ error: "Product name is required" }, { status: 400 });
  const id = crypto.randomUUID();
  const baseSlug = String(body.slug || name).trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const slug = `${baseSlug}-${id.slice(0, 8)}`;
  const price = Number(body.price);
  const stock = Number(body.stock ?? 0);
  const oldPrice = body.oldPrice == null || body.oldPrice === "" ? null : Number(body.oldPrice);
  if (
    !Number.isFinite(price) || price < 0 ||
    (oldPrice !== null && (!Number.isFinite(oldPrice) || oldPrice < 0)) ||
    !Number.isInteger(stock) || stock < 0
  ) {
    return NextResponse.json({ error: "Enter a valid price and non-negative whole-number stock" }, { status: 400 });
  }
  let image: string | null;
  try {
    image = validateImageDataUrl(body.image);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Invalid image" }, { status: 400 });
  }
  const now = new Date().toISOString();
  const db = await ensureDatabase();
  try {
    await db.query(`
      INSERT INTO products (
        id, slug, brand, name, category, price, old_price, rating, reviews_count, stock,
        badges, image, images, description, benefits, ingredients, how_to_use,
        featured, published, sku, created_at, updated_at
      ) VALUES (
        $1,$2,$3,$4,$5,$6,$7,0,0,$8,'[]',$9,
        CASE WHEN $9::text IS NULL THEN '[]'::jsonb ELSE jsonb_build_array($9::text) END,
        $10,'[]',$11,$12,$13,$14,$15,$16,$16
      )
    `, [
      id, slug, String(body.brand ?? ""), name, String(body.category ?? "skincare"),
      price, oldPrice,
      stock, image,
      String(body.description ?? ""), String(body.ingredients ?? ""),
      String(body.howToUse ?? ""), Boolean(body.featured),
      body.published !== false, body.sku ? String(body.sku) : null, now
    ]);
  } catch (error) {
    const code = error && typeof error === "object" && "code" in error ? error.code : undefined;
    if (code === "23505") {
      return NextResponse.json({ error: "A product with this slug or SKU already exists" }, { status: 409 });
    }
    console.error("Product creation failed", error);
    return NextResponse.json({ error: "Unable to save product" }, { status: 500 });
  }
  await db.query(`
    INSERT INTO audit_logs (id, admin_id, action, entity_type, entity_id, details, created_at)
    VALUES ($1,$2,'CREATE','PRODUCT',$3,$4,$5)
  `, [crypto.randomUUID(), admin.id, id, JSON.stringify({ name }), now]);
  return NextResponse.json({ id, slug }, { status: 201 });
}
