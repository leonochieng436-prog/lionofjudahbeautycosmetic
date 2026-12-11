import { Pool } from "@neondatabase/serverless";
import { PRODUCTS } from "./products";
import type { Product } from "./types";

const globalForPool = globalThis as typeof globalThis & { lojNeonPool?: Pool };

export function getDb(): Pool {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required");
  }
  if (!globalForPool.lojNeonPool) {
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: true,
    });
    pool.on("error", (error: Error) => {
      console.error("Unexpected Neon connection error", error);
    });
    globalForPool.lojNeonPool = pool;
  }
  return globalForPool.lojNeonPool;
}

let initialization: Promise<void> | null = null;

export async function ensureDatabase(): Promise<Pool> {
  if (initialization) {
    await initialization;
    return getDb();
  }
  initialization = initializeDatabase();
  await initialization;
  return getDb();
}

function mapProductRow(row: Record<string, unknown>): Product {
  const stringArray = (value: unknown): string[] =>
    Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];

  return {
    id: String(row.id),
    slug: String(row.slug),
    brand: String(row.brand ?? ""),
    name: String(row.name),
    category: String(row.category),
    price: Number(row.price),
    oldPrice: row.oldPrice == null ? undefined : Number(row.oldPrice),
    rating: Number(row.rating ?? 0),
    reviewsCount: Number(row.reviewsCount ?? 0),
    stock: Number(row.stock ?? 0),
    badges: stringArray(row.badges).filter(
      (badge): badge is Product["badges"][number] =>
        badge === "SALE" || badge === "NEW" || badge === "BEST SELLER" || badge === "LOW STOCK"
    ),
    image: typeof row.image === "string" ? row.image : undefined,
    description: String(row.description ?? ""),
    benefits: stringArray(row.benefits),
    ingredients: String(row.ingredients ?? ""),
    howToUse: String(row.howToUse ?? ""),
  };
}

const STOREFRONT_PRODUCT_COLUMNS = `
  id, slug, brand, name, category, price::float AS price, old_price::float AS "oldPrice",
  rating, reviews_count AS "reviewsCount", stock, badges, image, description, benefits,
  ingredients, how_to_use AS "howToUse"
`;

export async function getPublishedProducts(): Promise<Product[]> {
  const db = await ensureDatabase();
  const result = await db.query(
    `SELECT ${STOREFRONT_PRODUCT_COLUMNS} FROM products WHERE published = TRUE ORDER BY created_at DESC`
  );
  return result.rows.map((row) => mapProductRow(row as Record<string, unknown>));
}

export async function getPublishedProductBySlug(slug: string): Promise<Product | null> {
  const db = await ensureDatabase();
  const result = await db.query(
    `SELECT ${STOREFRONT_PRODUCT_COLUMNS} FROM products WHERE published = TRUE AND slug = $1 LIMIT 1`,
    [slug]
  );
  const row = result.rows[0];
  return row ? mapProductRow(row as Record<string, unknown>) : null;
}

async function initializeDatabase(): Promise<void> {
  const db = getDb();
  await db.query(`
    CREATE TABLE IF NOT EXISTS admins (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'ADMIN',
      active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      admin_id TEXT NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
      expires_at TIMESTAMPTZ NOT NULL,
      created_at TIMESTAMPTZ NOT NULL
    );
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT,
      image TEXT,
      visible BOOLEAN NOT NULL DEFAULT TRUE,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL
    );
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      brand TEXT NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      price NUMERIC(12,2) NOT NULL,
      old_price NUMERIC(12,2),
      rating NUMERIC(3,1) NOT NULL DEFAULT 0,
      reviews_count INTEGER NOT NULL DEFAULT 0,
      stock INTEGER NOT NULL DEFAULT 0,
      badges JSONB NOT NULL DEFAULT '[]'::jsonb,
      image TEXT,
      images JSONB NOT NULL DEFAULT '[]'::jsonb,
      description TEXT,
      benefits JSONB NOT NULL DEFAULT '[]'::jsonb,
      ingredients TEXT,
      how_to_use TEXT,
      featured BOOLEAN NOT NULL DEFAULT FALSE,
      published BOOLEAN NOT NULL DEFAULT TRUE,
      sku TEXT,
      created_at TIMESTAMPTZ NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL
    );
    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT,
      active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL
    );
  `);

  await db.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      customer_id TEXT REFERENCES customers(id),
      full_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT,
      location TEXT NOT NULL,
      delivery_address TEXT NOT NULL,
      notes TEXT,
      subtotal NUMERIC(12,2) NOT NULL,
      delivery_fee NUMERIC(12,2) NOT NULL,
      total NUMERIC(12,2) NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDING',
      payment_status TEXT NOT NULL DEFAULT 'PENDING',
      payment_method TEXT NOT NULL DEFAULT 'WHATSAPP',
      created_at TIMESTAMPTZ NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL
    );
    CREATE TABLE IF NOT EXISTS order_items (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id TEXT,
      name TEXT NOT NULL,
      brand TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      price NUMERIC(12,2) NOT NULL
    );
    CREATE TABLE IF NOT EXISTS stock_movements (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL REFERENCES products(id),
      quantity_change INTEGER NOT NULL,
      reason TEXT NOT NULL,
      reference_id TEXT,
      admin_id TEXT,
      created_at TIMESTAMPTZ NOT NULL
    );
    CREATE TABLE IF NOT EXISTS coupons (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL UNIQUE,
      type TEXT NOT NULL,
      value NUMERIC(12,2) NOT NULL,
      minimum_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
      starts_at TIMESTAMPTZ,
      expires_at TIMESTAMPTZ,
      usage_limit INTEGER,
      used_count INTEGER NOT NULL DEFAULT 0,
      active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL
    );
    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      read BOOLEAN NOT NULL DEFAULT FALSE,
      reference_id TEXT,
      created_at TIMESTAMPTZ NOT NULL
    );
    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      admin_id TEXT,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT,
      details TEXT,
      created_at TIMESTAMPTZ NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
    CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
    CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at);
  `);

  const productCount = await db.query("SELECT COUNT(*)::int AS count FROM products");
  if (productCount.rows[0]?.count === 0) {
    const client = await db.connect();
    try {
      await client.query("BEGIN");
      const usedIds = new Set<string>();
      const usedSlugs = new Set<string>();
      for (const product of PRODUCTS) {
        let id = product.id;
        if (usedIds.has(id)) id = `${id}-${usedIds.size + 1}`;
        usedIds.add(id);
        let slug = product.slug;
        if (usedSlugs.has(slug)) slug = `${slug}-${id}`;
        usedSlugs.add(slug);
        const now = new Date().toISOString();
        await client.query(`
          INSERT INTO products (
            id, slug, brand, name, category, price, old_price, rating, reviews_count,
            stock, badges, image, images, description, benefits, ingredients, how_to_use,
            featured, published, sku, created_at, updated_at
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,TRUE,$19,$20,$20)
        `, [
          id, slug, product.brand, product.name, product.category, product.price,
          product.oldPrice ?? null, product.rating, product.reviewsCount, product.stock,
          JSON.stringify(product.badges), product.image ?? null,
          JSON.stringify(product.image ? [product.image] : []), product.description,
          JSON.stringify(product.benefits), product.ingredients, product.howToUse,
          product.badges.includes("BEST SELLER"),
          `LOJ-${product.id.toUpperCase()}`, now,
        ]);
      }
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  const categoryCount = await db.query("SELECT COUNT(*)::int AS count FROM categories");
  if (categoryCount.rows[0]?.count === 0) {
    const categories = [
      ["skincare", "Skincare"], ["bodycare", "Bodycare"], ["haircare", "Haircare"],
      ["wellness", "Wellness"], ["makeup", "Makeup"], ["fragrance", "Fragrance"],
      ["beauty-tools", "Beauty Tools"],
    ];
    const now = new Date().toISOString();
    for (const [index, category] of categories.entries()) {
      await db.query(
        `INSERT INTO categories (id,name,slug,visible,sort_order,created_at,updated_at)
         VALUES ($1,$2,$3,TRUE,$4,$5,$5)`,
        [category[0], category[1], category[0], index, now]
      );
    }
  }
}
