import Link from "next/link";
<<<<<<< HEAD
import type { Product } from "@/lib/types";
import SectionHeading from "@/components/ui/SectionHeading";
import ProductGrid from "@/components/shop/ProductGrid";

export default function Bodycare({ products }: { products: Product[] }) {
  if (products.length === 0) return null;
=======
import { PRODUCTS } from "@/lib/products";
import SectionHeading from "@/components/ui/SectionHeading";
import ProductGrid from "@/components/shop/ProductGrid";

export default function Bodycare() {
  const products = PRODUCTS.filter((product) => product.category === "bodycare");
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86

  return (
    <section className="section-pad">
      <div className="container-edge">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading eyebrow="Care From Head To Toe" title="Bodycare" />
          <Link href="/shop?category=bodycare" className="text-sm font-semibold text-brand-blue hover:underline">
            Shop Bodycare →
          </Link>
        </div>
        <div className="mt-10">
          <ProductGrid products={products} horizontal />
        </div>
      </div>
    </section>
  );
}
