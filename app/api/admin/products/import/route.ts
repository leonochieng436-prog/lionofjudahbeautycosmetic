import { NextResponse } from "next/server";
import crypto from "node:crypto";
import readXlsxFile from "read-excel-file/node";
import { ensureDatabase } from "@/lib/adminStore";
import { getSessionAdmin } from "@/lib/adminAuth";
import { uploadImageToDataUrl } from "@/lib/productImageUpload";

export const runtime = "nodejs";

const MAX_SHEET_SIZE = 5 * 1024 * 1024;
const MAX_IMPORT_SIZE = 8 * 1024 * 1024;
const MAX_ROWS = 700;

type ImportRow = {
  rowNumber: number;
  name: string;
  brand: string;
  category: string;
  price: number;
  oldPrice: number | null;
  stock: number;
  sku: string | null;
  description: string;
  ingredients: string;
  howToUse: string;
  imageFilename: string;
};

function cellText(value: unknown): string {
  if (value == null) return "";
  if (value instanceof Date) return value.toISOString();
  return String(value).trim();
}

function parseCsv(input: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let index = 0; index < input.length; index += 1) {
    const character = input[index];
    if (character === '"') {
      if (quoted && input[index + 1] === '"') {
        field += '"';
        index += 1;
      } else {
        quoted = !quoted;
      }
    } else if (character === "," && !quoted) {
      row.push(field);
      field = "";
    } else if ((character === "\n" || character === "\r") && !quoted) {
      if (character === "\r" && input[index + 1] === "\n") index += 1;
      row.push(field);
      field = "";
      if (row.some((cell) => cell.trim())) rows.push(row);
      row = [];
    } else {
      field += character;
    }
  }
  if (quoted) throw new Error("CSV contains an unclosed quoted field");
  if (field || row.length) {
    row.push(field);
    if (row.some((cell) => cell.trim())) rows.push(row);
  }
  return rows;
}

function slugify(value: string): string {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export async function POST(request: Request) {
  const admin = await getSessionAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const formData = await request.formData();
  const sheet = formData.get("file");
  if (!(sheet instanceof File) || !sheet.name) {
    return NextResponse.json({ error: "Choose a .csv or .xlsx product file" }, { status: 400 });
  }
  if (sheet.size === 0 || sheet.size > MAX_SHEET_SIZE) {
    return NextResponse.json({ error: "The product file must be smaller than 5 MB" }, { status: 400 });
  }
  const extension = sheet.name.toLowerCase().split(".").pop();
  if (extension !== "csv" && extension !== "xlsx") {
    return NextResponse.json({ error: "Only CSV and Excel (.xlsx) files are supported" }, { status: 400 });
  }

  const imageFiles = formData.getAll("images").filter((value): value is File => value instanceof File && value.size > 0);
  if (imageFiles.length > MAX_ROWS) {
    return NextResponse.json({ error: `Upload no more than ${MAX_ROWS} product images at once` }, { status: 400 });
  }
  const totalUploadBytes = sheet.size + imageFiles.reduce((sum, file) => sum + file.size, 0);
  if (totalUploadBytes > MAX_IMPORT_SIZE) {
    return NextResponse.json({ error: "The spreadsheet and images must total less than 8 MB" }, { status: 400 });
  }

  const content = Buffer.from(await sheet.arrayBuffer());
  let rawRows: unknown[][];
  try {
    if (extension === "xlsx") {
      const sheets = await readXlsxFile(content);
      rawRows = sheets[0]?.data ?? [];
    } else {
      rawRows = parseCsv(content.toString("utf8"));
    }
  } catch (error) {
    return NextResponse.json({
      error: error instanceof Error ? `Could not read the spreadsheet: ${error.message}` : "Could not read the spreadsheet",
    }, { status: 400 });
  }
  if (rawRows.length < 2) {
    return NextResponse.json({ error: "The file must include a header row and at least one product" }, { status: 400 });
  }
  if (rawRows.length - 1 > MAX_ROWS) {
    return NextResponse.json({ error: `Import no more than ${MAX_ROWS} products per file` }, { status: 400 });
  }

  const columnIndex = new Map<string, number>();
  rawRows[0].forEach((value, index) => {
    const header = cellText(value).toLowerCase().replace(/[^a-z]/g, "");
    if (header) columnIndex.set(header, index);
  });
  const readCell = (row: unknown[], ...names: string[]) => {
    for (const name of names) {
      const index = columnIndex.get(name);
      if (index !== undefined) return cellText(row[index]);
    }
    return "";
  };

  const uploadedImages = new Map<string, string>();
  try {
    for (const file of imageFiles) {
      const image = await uploadImageToDataUrl(file);
      uploadedImages.set(file.name.toLowerCase(), image);
    }
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Invalid product image" }, { status: 400 });
  }

  const rows: ImportRow[] = [];
  const rowErrors: string[] = [];
  rawRows.slice(1).forEach((row, index) => {
    const rowNumber = index + 2;
    if (!row.some((value) => cellText(value))) return;
    const name = readCell(row, "name", "productname");
    const category = slugify(readCell(row, "category"));
    const price = Number(readCell(row, "price"));
    const rawOldPrice = readCell(row, "oldprice", "regularprice");
    const oldPrice = rawOldPrice ? Number(rawOldPrice) : null;
    const rawStock = readCell(row, "stock", "quantity");
    const stock = rawStock ? Number(rawStock) : 0;
    if (!name) rowErrors.push(`Row ${rowNumber}: product name is required`);
    if (!category) rowErrors.push(`Row ${rowNumber}: category is required`);
    if (category.length > 80) rowErrors.push(`Row ${rowNumber}: category must be 80 characters or fewer`);
    if (!Number.isFinite(price) || price < 0) rowErrors.push(`Row ${rowNumber}: price must be a non-negative number`);
    if (oldPrice !== null && (!Number.isFinite(oldPrice) || oldPrice < 0)) rowErrors.push(`Row ${rowNumber}: oldPrice must be a non-negative number`);
    if (!Number.isInteger(stock) || stock < 0) rowErrors.push(`Row ${rowNumber}: stock must be a non-negative whole number`);
    rows.push({
      rowNumber,
      name,
      brand: readCell(row, "brand"),
      category,
      price,
      oldPrice,
      stock,
      sku: readCell(row, "sku") || null,
      description: readCell(row, "description"),
      ingredients: readCell(row, "ingredients"),
      howToUse: readCell(row, "howtouse", "usage"),
      imageFilename: readCell(row, "image", "imagefilename").toLowerCase(),
    });
  });
  if (rows.length === 0) rowErrors.push("No product rows were found");
  const seenSkus = new Map<string, number>();
  const seenNamesAndBrands = new Map<string, { rowNumber: number; hasSku: boolean }>();
  for (const row of rows) {
    const skuKey = row.sku?.trim().toLowerCase();
    if (skuKey) {
      const previousSkuRow = seenSkus.get(skuKey);
      if (previousSkuRow !== undefined) {
        rowErrors.push(`Rows ${previousSkuRow} and ${row.rowNumber}: SKU "${row.sku}" appears more than once`);
      } else {
        seenSkus.set(skuKey, row.rowNumber);
      }
    }

    const nameBrandKey = `${row.name.trim().toLowerCase()}\u0000${row.brand.trim().toLowerCase()}`;
    const previousName = seenNamesAndBrands.get(nameBrandKey);
    if (previousName && (!skuKey || !previousName.hasSku)) {
      rowErrors.push(`Rows ${previousName.rowNumber} and ${row.rowNumber}: the same product name and brand appears more than once without distinct SKUs`);
    } else if (!previousName || !skuKey) {
      seenNamesAndBrands.set(nameBrandKey, { rowNumber: row.rowNumber, hasSku: Boolean(skuKey) });
    }
  }
  for (const row of rows) {
    if (row.imageFilename && !uploadedImages.has(row.imageFilename)) {
      rowErrors.push(`Row ${row.rowNumber}: image "${row.imageFilename}" was not included in the upload`);
    }
  }
  if (rowErrors.length) return NextResponse.json({ error: rowErrors.join(". ") }, { status: 400 });

  const db = await ensureDatabase();
  const client = await db.connect();
  const now = new Date().toISOString();
  let createdCount = 0;
  let updatedCount = 0;
  try {
    await client.query("BEGIN");
    const importedCategories = new Map(rows.map((row) => [
      row.category,
      row.category.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" "),
    ]));
    await client.query(`
        INSERT INTO categories (id, name, slug, visible, sort_order, created_at, updated_at)
        SELECT input.slug, input.name, input.slug, TRUE, 100, input.created_at, input.updated_at
        FROM jsonb_to_recordset($1::jsonb) AS input(
          slug text, name text, created_at timestamptz, updated_at timestamptz
        )
        ON CONFLICT (slug) DO NOTHING
    `, [JSON.stringify(Array.from(importedCategories, ([slug, name]) => ({
      slug,
      name,
      created_at: now,
      updated_at: now,
    })))]);

    const matchesResult = await client.query(`
      SELECT p.id, import_key.row_number
      FROM products p
      JOIN jsonb_to_recordset($1::jsonb) AS import_key(
        row_number integer, sku text, name text, brand text
      )
        ON (
          import_key.sku IS NOT NULL
          AND lower(btrim(p.sku)) = lower(btrim(import_key.sku))
        ) OR (
          import_key.sku IS NULL
          AND lower(btrim(p.name)) = import_key.name
          AND lower(btrim(p.brand)) = import_key.brand
        )
    `, [JSON.stringify(rows.map((row) => ({
      row_number: row.rowNumber,
      sku: row.sku,
      name: row.name.trim().toLowerCase(),
      brand: row.brand.trim().toLowerCase(),
    })))]);
    const matchedProducts = new Map<number, string[]>();
    for (const match of matchesResult.rows) {
      const rowNumber = Number(match.row_number);
      const matches = matchedProducts.get(rowNumber) ?? [];
      matches.push(String(match.id));
      matchedProducts.set(rowNumber, matches);
    }

    const existingProductOwners = new Map<string, number>();
    const updatedRows: Array<{ id: string; row: ImportRow; image: string | null }> = [];
    const newRows: Array<{ id: string; slug: string; row: ImportRow; image: string | null }> = [];
    for (const row of rows) {
      const matches = matchedProducts.get(row.rowNumber) ?? [];
      if (matches.length > 1) {
        rowErrors.push(`Row ${row.rowNumber}: more than one existing product matches this SKU or name and brand`);
        continue;
      }
      const existingId = matches[0];
      if (existingId) {
        const owner = existingProductOwners.get(existingId);
        if (owner !== undefined) {
          rowErrors.push(`Rows ${owner} and ${row.rowNumber}: both match the same existing product`);
          continue;
        }
        existingProductOwners.set(existingId, row.rowNumber);
        updatedRows.push({
          id: existingId,
          row,
          image: row.imageFilename ? uploadedImages.get(row.imageFilename) ?? null : null,
        });
      } else {
        const id = crypto.randomUUID();
        newRows.push({
          id,
          slug: `${slugify(row.name)}-${id.slice(0, 8)}`,
          row,
          image: row.imageFilename ? uploadedImages.get(row.imageFilename) ?? null : null,
        });
      }
    }
    if (rowErrors.length) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: rowErrors.join(". ") }, { status: 400 });
    }

    if (updatedRows.length) {
      await client.query(`
        UPDATE products AS p SET
          brand = input.brand,
          name = input.name,
          category = input.category,
          price = input.price,
          old_price = input.old_price,
          stock = input.stock,
          image = COALESCE(input.image, p.image),
          images = CASE WHEN input.image IS NULL THEN p.images ELSE jsonb_build_array(input.image) END,
          description = input.description,
          ingredients = input.ingredients,
          how_to_use = input.how_to_use,
          sku = COALESCE(input.sku, p.sku),
          updated_at = input.updated_at
        FROM jsonb_to_recordset($1::jsonb) AS input(
          id text, brand text, name text, category text, price numeric, old_price numeric,
          stock integer, image text, description text, ingredients text, how_to_use text,
          sku text, updated_at timestamptz
        )
        WHERE p.id = input.id
      `, [JSON.stringify(updatedRows.map(({ id, row, image }) => ({
        id,
        brand: row.brand,
        name: row.name,
        category: row.category,
        price: row.price,
        old_price: row.oldPrice,
        stock: row.stock,
        image,
        description: row.description,
        ingredients: row.ingredients,
        how_to_use: row.howToUse,
        sku: row.sku,
        updated_at: now,
      })))]);
    }

    if (newRows.length) {
      await client.query(`
        INSERT INTO products (
          id, slug, brand, name, category, price, old_price, rating, reviews_count, stock,
          badges, image, images, description, benefits, ingredients, how_to_use,
          featured, published, sku, created_at, updated_at
        )
        SELECT
          input.id, input.slug, input.brand, input.name, input.category, input.price,
          input.old_price, 0, 0, input.stock, '[]'::jsonb, input.image,
          CASE WHEN input.image IS NULL THEN '[]'::jsonb ELSE jsonb_build_array(input.image) END,
          input.description, '[]'::jsonb, input.ingredients, input.how_to_use,
          FALSE, TRUE, input.sku, input.created_at, input.updated_at
        FROM jsonb_to_recordset($1::jsonb) AS input(
          id text, slug text, brand text, name text, category text, price numeric,
          old_price numeric, stock integer, image text, description text,
          ingredients text, how_to_use text, sku text, created_at timestamptz,
          updated_at timestamptz
        )
      `, [JSON.stringify(newRows.map(({ id, slug, row, image }) => ({
        id,
        slug,
        brand: row.brand,
        name: row.name,
        category: row.category,
        price: row.price,
        old_price: row.oldPrice,
        stock: row.stock,
        image,
        description: row.description,
        ingredients: row.ingredients,
        how_to_use: row.howToUse,
        sku: row.sku,
        created_at: now,
        updated_at: now,
      })))]);
    }
    createdCount = newRows.length;
    updatedCount = updatedRows.length;
    await client.query(`
      INSERT INTO audit_logs (id, admin_id, action, entity_type, details, created_at)
      VALUES ($1,$2,'BULK_IMPORT','PRODUCTS',$3,$4)
    `, [crypto.randomUUID(), admin.id, JSON.stringify({
      count: rows.length,
      created: createdCount,
      updated: updatedCount,
      filename: sheet.name,
    }), now]);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Product import failed", error);
    return NextResponse.json({ error: "Import failed. Check for duplicate or invalid product data and retry." }, { status: 409 });
  } finally {
    client.release();
  }

  return NextResponse.json({
    imported: rows.length,
    created: createdCount,
    updated: updatedCount,
  });
}
