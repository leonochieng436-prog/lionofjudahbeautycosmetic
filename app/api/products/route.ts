import { NextResponse } from "next/server";
import { getPublishedProducts } from "@/lib/adminStore";

export const dynamic = "force-dynamic";

export async function GET() {
  const products = await getPublishedProducts();
  return NextResponse.json(products);
}
