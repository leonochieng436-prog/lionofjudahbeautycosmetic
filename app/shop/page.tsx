import { Suspense } from "react";
import type { Metadata } from "next";
import ShopClient from "@/components/shop/ShopClient";
<<<<<<< HEAD
import { getPublishedProducts } from "@/lib/adminStore";

export const dynamic = "force-dynamic";
=======
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86

export const metadata: Metadata = {
  title: "Shop All Products",
  description:
    "Browse skincare, bodycare, haircare, wellness, makeup, fragrance and beauty tools — filter, sort and shop the full Lion of Judah range.",
};

<<<<<<< HEAD
export default async function ShopPage() {
  const products = await getPublishedProducts();

  return (
    <Suspense fallback={<div className="container-edge section-pad">Loading products…</div>}>
      <ShopClient products={products} />
=======
export default function ShopPage() {
  return (
    <Suspense fallback={<div className="container-edge section-pad">Loading products…</div>}>
      <ShopClient />
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
    </Suspense>
  );
}
