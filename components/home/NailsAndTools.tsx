import Link from "next/link";
<<<<<<< HEAD
import type { Product } from "@/lib/types";
import SectionHeading from "@/components/ui/SectionHeading";
import ProductGrid from "@/components/shop/ProductGrid";

export default function NailsAndTools({ products }: { products: Product[] }) {
  if (products.length === 0) return null;
=======
import { PRODUCTS } from "@/lib/products";
import SectionHeading from "@/components/ui/SectionHeading";
import ProductGrid from "@/components/shop/ProductGrid";

export default function NailsAndTools() {
  const products = PRODUCTS.filter((product) => product.category === "beauty-tools");
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86

  return (
    <section className="section-pad bg-brand-light/40">
      <div className="container-edge">
        <div className="flex flex-wrap items-end justify-between gap-4">
<<<<<<< HEAD
          <SectionHeading eyebrow="Complete Your Kit" title="Beauty Tools" />
          <Link href="/shop?category=beauty-tools" className="text-sm font-semibold text-brand-blue hover:underline">
            Shop Beauty Tools →
=======
          <SectionHeading eyebrow="Complete Your Kit" title="Nails & Tools" />
          <Link href="/shop?category=beauty-tools" className="text-sm font-semibold text-brand-blue hover:underline">
            Shop Tools →
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
          </Link>
        </div>
        <div className="mt-10">
          <ProductGrid products={products} horizontal />
        </div>
      </div>
    </section>
  );
}
