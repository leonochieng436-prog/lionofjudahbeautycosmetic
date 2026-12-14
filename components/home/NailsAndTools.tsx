import Link from "next/link";
import type { Product } from "@/lib/types";
import SectionHeading from "@/components/ui/SectionHeading";
import ProductGrid from "@/components/shop/ProductGrid";

export default function NailsAndTools({ products }: { products: Product[] }) {
  if (products.length === 0) return null;

  return (
    <section className="section-pad bg-brand-light/40">
      <div className="container-edge">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading eyebrow="Complete Your Kit" title="Beauty Tools" />
          <Link href="/shop?category=beauty-tools" className="text-sm font-semibold text-brand-blue hover:underline">
            Shop Beauty Tools →
          </Link>
        </div>
        <div className="mt-10">
          <ProductGrid products={products} horizontal />
        </div>
      </div>
    </section>
  );
}
