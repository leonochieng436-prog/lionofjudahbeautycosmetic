"use client";

import Link from "next/link";
import { Product } from "@/lib/types";
import { discountPercent, formatKES } from "@/lib/utils";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import PlaceholderImage from "@/components/ui/PlaceholderImage";
<<<<<<< HEAD
=======
import Rating from "@/components/ui/Rating";
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
import Badge from "@/components/ui/Badge";

export default function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const { toggle, isWishlisted } = useWishlist();
  const discount = discountPercent(product.price, product.oldPrice);
  const wishlisted = isWishlisted(product.id);

  return (
<<<<<<< HEAD
    <div className="group relative flex flex-col bg-white">
=======
    <div className="group relative flex flex-col border border-line/20 bg-white transition-shadow hover:shadow-card">
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
      <div className="relative aspect-square w-full overflow-hidden">
        <Link href={`/product/${product.slug}`} className="block h-full w-full">
          <PlaceholderImage
            image={product.image}
            label={product.name}
            brand={product.brand}
            className="h-full w-full transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        <div className="absolute left-2.5 top-2.5 flex flex-col gap-1.5">
          {product.badges.slice(0, 2).map((b) => (
            <Badge key={b} type={b} />
          ))}
        </div>

        <button
          type="button"
          onClick={() => toggle(product.id, product.name)}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={wishlisted}
          className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center bg-white/90 text-ink transition-colors hover:bg-white sm:right-2.5 sm:top-2.5"
        >
          <svg
            viewBox="0 0 20 20"
            className="h-4 w-4"
            fill={wishlisted ? "#1683FF" : "none"}
            stroke={wishlisted ? "#1683FF" : "currentColor"}
            strokeWidth="1.5"
          >
            <path d="M10 17.3l-1.1-1C4.4 12.4 2 10.2 2 7.4 2 5.2 3.7 3.5 5.9 3.5c1.3 0 2.5.6 3.1 1.6.6-1 1.8-1.6 3.1-1.6 2.2 0 3.9 1.7 3.9 3.9 0 2.8-2.4 5-6.9 8.9l-1.1 1z" />
          </svg>
        </button>

        <button
          type="button"
<<<<<<< HEAD
          onClick={() => addItem(product.id, 1, product)}
=======
          onClick={() => addItem(product.id)}
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
          className="absolute inset-x-2.5 bottom-2.5 translate-y-2 bg-ink py-2.5 text-center text-xs font-semibold tracking-wide text-white opacity-0 transition-all duration-200 hover:bg-brand-blue group-hover:translate-y-0 group-hover:opacity-100 sm:block hidden"
        >
          ADD TO CART
        </button>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5 p-2.5 sm:gap-2 sm:p-3">
        <span className="truncate text-[10px] font-semibold uppercase tracking-wide text-muted sm:text-[11px]">
          {product.brand}
        </span>
        <Link
          href={`/product/${product.slug}`}
          className="line-clamp-2 min-h-[2.5rem] font-body text-[13px] font-medium leading-5 text-ink hover:text-brand-blue sm:text-sm"
        >
          {product.name}
        </Link>
<<<<<<< HEAD
=======
        <Rating value={product.rating} count={product.reviewsCount} />
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
        <div className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="text-[13px] font-semibold text-ink sm:text-sm">{formatKES(product.price)}</span>
          {product.oldPrice && (
            <span className="text-xs text-muted line-through">{formatKES(product.oldPrice)}</span>
          )}
          {discount && <span className="text-xs font-semibold text-brand-blue">{discount}% OFF</span>}
        </div>
        <button
          type="button"
<<<<<<< HEAD
          onClick={() => addItem(product.id, 1, product)}
=======
          onClick={() => addItem(product.id)}
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
          className="mt-2 w-full border border-ink py-2.5 text-[11px] font-semibold tracking-wide text-ink transition-colors hover:bg-ink hover:text-white sm:hidden"
        >
          ADD TO CART
        </button>
      </div>
    </div>
  );
}
