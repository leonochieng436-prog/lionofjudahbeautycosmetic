import { NextResponse } from "next/server";
import crypto from "node:crypto";
import readXlsxFile from "read-excel-file/node";
import { ensureDatabase } from "@/lib/adminStore";
import { getSessionAdmin } from "@/lib/adminAuth";
import { uploadImageToDataUrl } from "@/lib/productImageUpload";

export const runtime = "nodejs";

const MAX_SHEET_SIZE = 5 * 1024 * 1024;
const MAX_IMPORT_SIZE = 8 * 1024 * 1024;
const MAX_ROWS = 200;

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
  for (const row of rows) {
    if (row.imageFilename && !uploadedImages.has(row.imageFilename)) {
      rowErrors.push(`Row ${row.rowNumber}: image "${row.imageFilename}" was not included in the upload`);
    }
  }
  if (rowErrors.length) return NextResponse.json({ error: rowErrors.join(". ") }, { status: 400 });

  const db = await ensureDatabase();
  const client = await db.connect();
  const now = new Date().toISOString();
  try {
    await client.query("BEGIN");
    const importedCategories = new Map(rows.map((row) => [
      row.category,
      row.category.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" "),
    ]));
    for (const [slug, name] of importedCategories) {
      await client.query(`
        INSERT INTO categories (id, name, slug, visible, sort_order, created_at, updated_at)
        VALUES ($1, $2, $1, TRUE, 100, $3, $3)
        ON CONFLICT (slug) DO NOTHING
      `, [slug, name, now]);
    }
    for (const row of rows) {
      const id = crypto.randomUUID();
      const slug = `${slugify(row.name)}-${id.slice(0, 8)}`;
      const image = row.imageFilename ? uploadedImages.get(row.imageFilename) ?? null : null;
      await client.query(`
        INSERT INTO products (
          id, slug, brand, name, category, price, old_price, rating, reviews_count, stock,
          badges, image, images, description, benefits, ingredients, how_to_use,
          featured, published, sku, created_at, updated_at
        ) VALUES (
          $1,$2,$3,$4,$5,$6,$7,0,0,$8,'[]'::jsonb,$9,
          CASE WHEN $9::text IS NULL THEN '[]'::jsonb ELSE jsonb_build_array($9::text) END,
          $10,'[]'::jsonb,$11,$12,FALSE,TRUE,$13,$14,$14
        )
      `, [
        id, slug, row.brand, row.name, row.category, row.price, row.oldPrice,
        row.stock, image, row.description, row.ingredients, row.howToUse, row.sku, now,
      ]);
    }
    await client.query(`
      INSERT INTO audit_logs (id, admin_id, action, entity_type, details, created_at)
      VALUES ($1,$2,'BULK_IMPORT','PRODUCTS',$3,$4)
    `, [crypto.randomUUID(), admin.id, JSON.stringify({ count: rows.length, filename: sheet.name }), now]);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Product import failed", error);
    return NextResponse.json({ error: "Import failed. Check for duplicate or invalid product data and retry." }, { status: 409 });
  } finally {
    client.release();
  }

  return NextResponse.json({ imported: rows.length });
}
