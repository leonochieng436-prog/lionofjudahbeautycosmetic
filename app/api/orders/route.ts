import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { ensureDatabase } from "@/lib/adminStore";
import { computeDelivery } from "@/lib/utils";

export async function POST(request: Request) {
  const body = await request.json();
  const customer = body.customer ?? {};
  const items = Array.isArray(body.items) ? body.items : [];
  const fullName = String(customer.fullName ?? "").trim();
  const phone = String(customer.phone ?? "").trim();
  const location = String(customer.location ?? "").trim();
  const deliveryAddress = String(customer.deliveryAddress ?? "").trim();
  if (!fullName || phone.replace(/\D/g, "").length < 9 || !location || !deliveryAddress || items.length === 0) {
    return NextResponse.json({ error: "Valid customer details and cart items are required" }, { status: 400 });
  }

  const db = await ensureDatabase();
  const lineItems: Array<{ productId: string; name: string; brand: string; quantity: number; price: number }> = [];
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    for (const item of items) {
      const quantity = Number(item.quantity);
      if (!Number.isInteger(quantity) || quantity < 1) throw new Error("Invalid quantity");
      const dbProductResult = await client.query(
        "SELECT id, stock, published, price::float AS price, name, brand FROM products WHERE id = $1",
        [String(item.productId)]
      );
      const dbProduct = dbProductResult.rows[0] as
        | { id: string; stock: number; published: boolean; price: number; name: string; brand: string }
        | null;
      if (!dbProduct || dbProduct.published !== true) throw new Error("Product unavailable");
      if (dbProduct.stock < quantity) throw new Error(`Insufficient stock for ${dbProduct.name}`);
      lineItems.push({
        productId: dbProduct.id,
        name: dbProduct.name,
        brand: dbProduct.brand,
        quantity,
        price: dbProduct.price,
      });
    }
    const subtotal = lineItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const deliveryFee = computeDelivery(subtotal);
    const total = subtotal + deliveryFee;
    const now = new Date().toISOString();
    const orderId = `LOJ-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
    const customerId = crypto.randomUUID();
    const existingCustomerResult = await client.query("SELECT id FROM customers WHERE phone = $1", [phone]);
    let resolvedCustomerId = existingCustomerResult.rows[0]?.id as string | undefined;
    if (!resolvedCustomerId) {
      resolvedCustomerId = customerId;
      await client.query(`
        INSERT INTO customers (id, full_name, phone, email, active, created_at, updated_at)
        VALUES ($1,$2,$3,$4,TRUE,$5,$5)
      `, [customerId, fullName, phone, String(customer.email ?? "").trim() || null, now]);
    }
    await client.query(`
      INSERT INTO orders (
        id, customer_id, full_name, phone, email, location, delivery_address, notes,
        subtotal, delivery_fee, total, status, payment_status, payment_method, created_at, updated_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'PENDING','PENDING','WHATSAPP',$12,$12)
    `, [
      orderId, resolvedCustomerId, fullName, phone, String(customer.email ?? "").trim() || null,
      location, deliveryAddress, String(customer.notes ?? "").trim() || null,
      subtotal, deliveryFee, total, now
    ]);
    for (const item of lineItems) {
      await client.query(`
      INSERT INTO order_items (id, order_id, product_id, name, brand, quantity, price)
      VALUES ($1,$2,$3,$4,$5,$6,$7)
    `, [crypto.randomUUID(), orderId, item.productId, item.name, item.brand, item.quantity, item.price]);
    }
    await client.query(`
      INSERT INTO notifications (id, type, title, message, read, reference_id, created_at)
      VALUES ($1,'NEW_ORDER','New order received',$2,FALSE,$3,$4)
    `, [crypto.randomUUID(), `${orderId} - KES ${total.toLocaleString()}`, orderId, now]);
    await client.query("COMMIT");
    return NextResponse.json({ orderId, subtotal, deliveryFee, total, lineItems });
  } catch (error) {
    await client.query("ROLLBACK");
    const message = error instanceof Error ? error.message : "Unable to create order";
    return NextResponse.json({ error: message }, { status: 400 });
  } finally {
    client.release();
  }
}
