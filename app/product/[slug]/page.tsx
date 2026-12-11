import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PRODUCTS, getProductBySlug, getRelatedProducts } from "@/lib/products";
<<<<<<< HEAD
import { getCategoryLabel } from "@/lib/utils";
import { getPublishedProductBySlug } from "@/lib/adminStore";
=======
import { CATEGORY_LABELS } from "@/lib/utils";
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
import ProductGallery from "@/components/product/ProductGallery";
import ProductInfo from "@/components/product/ProductInfo";
import ProductTabs from "@/components/product/ProductTabs";
import ProductGrid from "@/components/shop/ProductGrid";
import ViewTracker from "@/components/product/ViewTracker";

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
<<<<<<< HEAD
  const product = getProductBySlug(slug) ?? await getPublishedProductBySlug(slug);
=======
  const product = getProductBySlug(slug);
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
  if (!product) return { title: "Product Not Found" };
  return {
    title: `${product.brand} ${product.name}`,
    description: product.description,
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
<<<<<<< HEAD
  const product = getProductBySlug(slug) ?? await getPublishedProductBySlug(slug);
=======
  const product = getProductBySlug(slug);
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
  if (!product) notFound();

  const related = getRelatedProducts(product, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${product.brand} ${product.name}`,
    description: product.description,
    brand: { "@type": "Brand", name: product.brand },
<<<<<<< HEAD
=======
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: product.rating,
      reviewCount: product.reviewsCount,
    },
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
    offers: {
      "@type": "Offer",
      priceCurrency: "KES",
      price: product.price,
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };

  return (
    <div className="container-edge section-pad !pt-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ViewTracker productId={product.id} />

      <nav className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-muted">
        <Link href="/" className="hover:text-brand-blue">Home</Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-brand-blue">Shop</Link>
        <span>/</span>
        <Link href={`/shop?category=${product.category}`} className="hover:text-brand-blue">
<<<<<<< HEAD
          {getCategoryLabel(product.category)}
=======
          {CATEGORY_LABELS[product.category]}
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
        </Link>
        <span>/</span>
        <span className="text-ink/70">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16">
        <ProductGallery product={product} />
        <ProductInfo product={product} />
      </div>

      <ProductTabs product={product} />

      {related.length > 0 && (
        <div className="mt-20 border-t border-line/15 pt-14">
          <h2 className="mb-8 font-display text-2xl text-ink">You May Also Like</h2>
          <ProductGrid products={related} />
        </div>
      )}
    </div>
  );
}
